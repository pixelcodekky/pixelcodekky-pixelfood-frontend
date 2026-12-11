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

/** What the cart needs from a restaurant (kept structural so the cart never imports restaurants). */
export type CartRestaurant = { deliveryPrice: number };

/** What the cart needs from a menu item. */
export type CartMenuItem = { _id: string; name: string; price: number };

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
