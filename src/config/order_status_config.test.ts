import { describe, expect, it } from 'vitest';
import type { OrderStatus } from '@/types';
import { ORDER_STATUS } from './order_status_config';

const ALL_STATUSES: OrderStatus[] = ['placed', 'paid', 'inProgress', 'outForDelivery', 'delivered'];

describe('ORDER_STATUS', () => {
    it('has exactly one entry per order status, in lifecycle order', () => {
        expect(ORDER_STATUS.map((s) => s.value)).toEqual(ALL_STATUSES);
    });

    it('maps statuses to user-facing labels', () => {
        const labels = Object.fromEntries(ORDER_STATUS.map((s) => [s.value, s.label]));
        expect(labels).toEqual({
            placed: 'Placed',
            paid: 'Awaiting Restaurant Confirmation',
            inProgress: 'In Progress',
            outForDelivery: 'Out for Delivery',
            delivered: 'Delivered',
        });
    });

    it('progresses from 0 to 100 in increasing steps', () => {
        const progress = ORDER_STATUS.map((s) => s.progressValue);
        expect(progress[0]).toBe(0);
        expect(progress.at(-1)).toBe(100);
        progress.slice(1).forEach((value, i) => expect(value).toBeGreaterThan(progress[i]));
    });
});
