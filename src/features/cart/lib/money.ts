import type { CartTotals } from '../types';

type PricedLine = { price: number; quantity: number };

/** Cents → "S$4.50" */
export const formatSGD = (cents: number) => `S$${(cents / 100).toFixed(2)}`;

/**
 * Display totals for a cart. All amounts in cents.
 * GST is charged on items + delivery (exclusive), rounded half-up to the cent.
 */
export const getCartTotals = (
    items: PricedLine[],
    deliveryCents: number,
    gstPercent: number,
): CartTotals => {
    const subtotalCents = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const totalCents = subtotalCents + deliveryCents;
    const gstCents = Math.round((totalCents * gstPercent) / 100);
    return {
        subtotalCents,
        deliveryCents,
        totalCents,
        gstCents,
        grandTotalCents: totalCents + gstCents,
    };
};
