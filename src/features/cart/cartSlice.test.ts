import { describe, expect, it } from 'vitest';
import {
    addItem,
    cartReducer,
    clearCart,
    decrementItem,
    removeItem,
    selectCartItemCount,
    selectItemQuantity,
} from './cartSlice';
import type { CartState } from './types';

const rice = { _id: 'm1', name: 'Chicken Rice', price: 450 };
const laksa = { _id: 'm2', name: 'Laksa', price: 600 };

const reduce = (...actions: Parameters<typeof cartReducer>[1][]) =>
    actions.reduce<CartState>(cartReducer, cartReducer(undefined, { type: 'init' }));

describe('cartSlice', () => {
    it('starts empty', () => {
        expect(reduce()).toEqual({ restaurantId: null, items: [] });
    });

    it('addItem adds a line, then increments it', () => {
        const state = reduce(
            addItem({ restaurantId: 'r1', item: rice }),
            addItem({ restaurantId: 'r1', item: rice }),
            addItem({ restaurantId: 'r1', item: laksa }),
        );
        expect(state).toEqual({
            restaurantId: 'r1',
            items: [
                { ...rice, quantity: 2 },
                { ...laksa, quantity: 1 },
            ],
        });
    });

    it('adding from another restaurant starts a new cart', () => {
        const state = reduce(
            addItem({ restaurantId: 'r1', item: rice }),
            addItem({ restaurantId: 'r2', item: laksa }),
        );
        expect(state).toEqual({ restaurantId: 'r2', items: [{ ...laksa, quantity: 1 }] });
    });

    it('decrementItem lowers quantity and removes the line at zero', () => {
        const twoRice = reduce(
            addItem({ restaurantId: 'r1', item: rice }),
            addItem({ restaurantId: 'r1', item: rice }),
            addItem({ restaurantId: 'r1', item: laksa }),
        );
        const oneRice = cartReducer(twoRice, decrementItem('m1'));
        expect(oneRice.items[0].quantity).toBe(1);

        const noRice = cartReducer(oneRice, decrementItem('m1'));
        expect(noRice.items.map((i) => i._id)).toEqual(['m2']);
        expect(noRice.restaurantId).toBe('r1');
    });

    it('emptying the cart releases the restaurant', () => {
        const state = reduce(addItem({ restaurantId: 'r1', item: rice }), decrementItem('m1'));
        expect(state).toEqual({ restaurantId: null, items: [] });
    });

    it('decrementItem ignores unknown items', () => {
        const before = reduce(addItem({ restaurantId: 'r1', item: rice }));
        expect(cartReducer(before, decrementItem('nope'))).toEqual(before);
    });

    it('removeItem drops the whole line', () => {
        const state = reduce(
            addItem({ restaurantId: 'r1', item: rice }),
            addItem({ restaurantId: 'r1', item: rice }),
            addItem({ restaurantId: 'r1', item: laksa }),
            removeItem('m1'),
        );
        expect(state.items).toEqual([{ ...laksa, quantity: 1 }]);
    });

    it('clearCart resets everything', () => {
        const state = reduce(addItem({ restaurantId: 'r1', item: rice }), clearCart());
        expect(state).toEqual({ restaurantId: null, items: [] });
    });

    it('selectors count items and look up quantities', () => {
        const cart = reduce(
            addItem({ restaurantId: 'r1', item: rice }),
            addItem({ restaurantId: 'r1', item: rice }),
            addItem({ restaurantId: 'r1', item: laksa }),
        );
        expect(selectCartItemCount({ cart })).toBe(3);
        expect(selectItemQuantity({ cart }, 'm1')).toBe(2);
        expect(selectItemQuantity({ cart }, 'missing')).toBe(0);
    });
});
