export type CartItem = {
    _id: string;
    name: string;
    /** Unit price in cents */
    price: number;
    quantity: number;
};

export type CartState = {
    /** Restaurant the cart belongs to; null when the cart is empty. */
    restaurantId: string | null;
    items: CartItem[];
};

export type CartTotals = {
    subtotalCents: number;
    deliveryCents: number;
    /** Items + delivery */
    totalCents: number;
    /** GST charged on `totalCents` */
    gstCents: number;
    /** `totalCents` + `gstCents` */
    grandTotalCents: number;
};
