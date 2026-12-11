import { describe, expect, it } from 'vitest';
import { getCartTotals } from './cartTotals';

describe('getCartTotals', () => {
    it('computes subtotal, total with delivery, 9% GST and grand total', () => {
        const items = [
            { price: 450, quantity: 2 }, // 9.00
            { price: 600, quantity: 1 }, // 6.00
        ];
        expect(getCartTotals(items, 300, 9)).toEqual({
            subtotal: '15.00',
            total: '18.00',
            gst: '1.62',
            totalWithGst: '19.62',
        });
    });

    it('charges only delivery (plus GST) for an empty cart', () => {
        expect(getCartTotals([], 250, 9)).toEqual({
            subtotal: '0.00',
            total: '2.50',
            gst: '0.23',
            totalWithGst: '2.73',
        });
    });

    it('rounds GST to cents', () => {
        // total 3.33 * 9% = 0.2997 -> 0.30
        expect(getCartTotals([{ price: 333, quantity: 1 }], 0, 9).gst).toBe('0.30');
    });

    it('returns zero GST when the rate is 0', () => {
        expect(getCartTotals([{ price: 1000, quantity: 1 }], 0, 0)).toMatchObject({
            gst: '0.00',
            totalWithGst: '10.00',
        });
    });
});
