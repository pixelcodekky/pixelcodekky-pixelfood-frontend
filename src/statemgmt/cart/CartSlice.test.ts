import { describe, expect, it } from 'vitest';
import reducer, { clearCart, updateCart } from './CartSlice';

describe('CartSlice', () => {
    it('starts empty', () => {
        expect(reducer(undefined, { type: 'init' })).toEqual({ restaurantId: null, totalItems: 0 });
    });

    it('updateCart sets restaurant and item count', () => {
        const state = reducer(undefined, updateCart({ restaurantId: 'r1', totalItems: 3 }));
        expect(state).toEqual({ restaurantId: 'r1', totalItems: 3 });
    });

    it('updateCart replaces a cart from another restaurant', () => {
        const first = reducer(undefined, updateCart({ restaurantId: 'r1', totalItems: 3 }));
        expect(reducer(first, updateCart({ restaurantId: 'r2', totalItems: 1 }))).toEqual({
            restaurantId: 'r2',
            totalItems: 1,
        });
    });

    it('clearCart resets state', () => {
        const filled = reducer(undefined, updateCart({ restaurantId: 'r1', totalItems: 3 }));
        expect(reducer(filled, clearCart())).toEqual({ restaurantId: null, totalItems: 0 });
    });
});
