type CartLine = {
    price: number; // cents
    quantity: number;
};

export type CartTotals = {
    /** Items only, S$ string with 2 decimals */
    subtotal: string;
    /** Items + delivery, S$ string with 2 decimals */
    total: string;
    /** GST on `total`, S$ string with 2 decimals */
    gst: string;
    /** `total` + `gst`, S$ string with 2 decimals */
    totalWithGst: string;
};

/**
 * Cart totals as displayed on the restaurant detail page.
 * Prices are in cents; results are dollar strings (`toFixed(2)`), matching the
 * rounding order the UI has always used (round total, then compute GST on it).
 */
export const getCartTotals = (
    items: CartLine[],
    deliveryPriceCents: number,
    gstPercent: number,
): CartTotals => {
    const itemsCents = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const subtotal = (itemsCents / 100).toFixed(2);
    const total = ((itemsCents + deliveryPriceCents) / 100).toFixed(2);
    const gst = ((parseFloat(total) * gstPercent) / 100).toFixed(2);
    const totalWithGst = (parseFloat(total) + parseFloat(gst)).toFixed(2);

    return { subtotal, total, gst, totalWithGst };
};
