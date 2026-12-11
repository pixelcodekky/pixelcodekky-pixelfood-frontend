import { describe, expect, it } from 'vitest';
import { makeOrder } from '@/test/fixtures/order';
import { getExpectedDeliveryTime, getOrderAmounts } from './orderAmounts';

describe('getOrderAmounts', () => {
    it('breaks an order down in cents, with GST contained in the total', () => {
        expect(getOrderAmounts(makeOrder())).toEqual({
            itemsCents: 1500,
            deliveryCents: 300,
            gstCents: 162, // 1962 × 9 / 109
            totalCents: 1962,
        });
    });

    it('treats missing prices, fee and GST as 0', () => {
        const order = makeOrder({
            cartItems: [{ menuItemId: 'm1', name: 'Mystery', quantity: 3 }],
            deliveryfee: undefined,
            gst: 0,
        });
        expect(getOrderAmounts(order)).toMatchObject({
            itemsCents: 0,
            deliveryCents: 0,
            gstCents: 0,
        });
    });
});

describe('getExpectedDeliveryTime', () => {
    it('adds the restaurant estimate to the order time', () => {
        expect(getExpectedDeliveryTime(makeOrder())).toBe('12:30');
    });

    it('falls back to the order time without a restaurant', () => {
        expect(getExpectedDeliveryTime({ createdAt: new Date(2026, 0, 1, 9, 5) })).toBe('09:05');
    });
});
