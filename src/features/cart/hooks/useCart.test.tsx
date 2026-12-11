import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { createTestStore } from '@/test/utils';
import { useCart } from './useCart';

const setup = () => {
    const store = createTestStore();
    const wrapper = ({ children }: { children: ReactNode }) => (
        <Provider store={store}>{children}</Provider>
    );
    return { store, ...renderHook(() => useCart(), { wrapper }) };
};

const rice = { _id: 'm1', name: 'Chicken Rice', price: 450 };
const laksa = { _id: 'm2', name: 'Laksa', price: 600 };

describe('useCart', () => {
    it('adds, decrements and removes items through the store', () => {
        const { result, store } = setup();

        act(() => {
            result.current.add('r1', rice);
            result.current.add('r1', rice);
            result.current.add('r1', laksa);
        });
        expect(result.current.restaurantId).toBe('r1');
        expect(result.current.itemCount).toBe(3);
        expect(result.current.quantityOf('m1')).toBe(2);

        act(() => result.current.decrement('m1'));
        expect(result.current.quantityOf('m1')).toBe(1);

        act(() => result.current.remove('m2'));
        expect(result.current.items.map((i) => i._id)).toEqual(['m1']);
        expect(store.getState().cart.items).toHaveLength(1);
    });

    it('computes totals with the configured GST (9% in tests)', () => {
        const { result } = setup();
        act(() => {
            result.current.add('r1', rice);
            result.current.add('r1', laksa);
        });
        expect(result.current.gstPercent).toBe(9);
        expect(result.current.totals(300)).toEqual({
            subtotalCents: 1050,
            deliveryCents: 300,
            totalCents: 1350,
            gstCents: 122, // 121.5 -> 122
            grandTotalCents: 1472,
        });
    });

    it('knows when the cart belongs to another restaurant', () => {
        const { result } = setup();
        expect(result.current.belongsToOtherRestaurant('r2')).toBe(false); // empty cart

        act(() => result.current.add('r1', rice));
        expect(result.current.belongsToOtherRestaurant('r1')).toBe(false);
        expect(result.current.belongsToOtherRestaurant('r2')).toBe(true);

        act(() => result.current.clear());
        expect(result.current.belongsToOtherRestaurant('r2')).toBe(false);
        expect(result.current.itemCount).toBe(0);
    });
});
