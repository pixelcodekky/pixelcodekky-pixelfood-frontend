import type { Order } from '../types';

export type OrderAmounts = {
    itemsCents: number;
    deliveryCents: number;
    /** GST contained in `totalCents` (the backend's total already includes GST). */
    gstCents: number;
    totalCents: number;
};

/** Money breakdown of a placed order, in cents. */
export const getOrderAmounts = (
    order: Pick<Order, 'cartItems' | 'deliveryfee' | 'gst' | 'totalAmount'>,
): OrderAmounts => {
    const itemsCents = order.cartItems.reduce(
        (sum, item) => sum + (item.price ?? 0) * (item.quantity ?? 0),
        0,
    );
    const totalCents = order.totalAmount ?? 0;
    const gst = order.gst ?? 0;
    return {
        itemsCents,
        deliveryCents: order.deliveryfee ?? 0,
        gstCents: gst > 0 ? Math.round((totalCents * gst) / (100 + gst)) : 0,
        totalCents,
    };
};

const pad = (n: number) => String(n).padStart(2, '0');

/** "HH:MM" when the order should arrive: created time + the restaurant's estimate. */
export const getExpectedDeliveryTime = (
    order: Pick<Order, 'createdAt'> & { restaurant?: { estimatedDeliveryTime?: number } },
) => {
    const eta = new Date(order.createdAt);
    eta.setMinutes(eta.getMinutes() + (order.restaurant?.estimatedDeliveryTime ?? 0));
    return `${pad(eta.getHours())}:${pad(eta.getMinutes())}`;
};
