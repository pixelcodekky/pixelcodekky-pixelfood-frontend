import { describe, expect, it } from 'vitest';
import { getCartTotals } from './cartTotals';

describe('getCartTotals', () => {
    it('computes subtotal, delivery, 9% GST on items + delivery, and grand total', () => {
        const items = [
            { price: 450, quantity: 2 }, // 9.00
            { price: 600, quantity: 1 }, // 6.00
        ];
        expect(getCartTotals(items, 300, 9)).toEqual({
            subtotalCents: 1500,
            deliveryCents: 300,
            totalCents: 1800,
            gstCents: 162,
            grandTotalCents: 1962,
        });
    });

    it('charges delivery (plus GST) for an empty cart', () => {
        expect(getCartTotals([], 250, 9)).toMatchObject({
            subtotalCents: 0,
            totalCents: 250,
            gstCents: 23, // 22.5 -> 23 (half-up)
            grandTotalCents: 273,
        });
    });

    it('rounds GST to the nearest cent', () => {
        expect(getCartTotals([{ price: 333, quantity: 1 }], 0, 9).gstCents).toBe(30); // 29.97
    });

    it('returns zero GST when the rate is 0', () => {
        expect(getCartTotals([{ price: 1000, quantity: 1 }], 0, 0)).toMatchObject({
            gstCents: 0,
            grandTotalCents: 1000,
        });
    });
});
