import type { CartItem } from '@/features/cart';
import type { Restaurant } from '@/types';
import type { CheckoutSessionRequest } from '../api/useCheckoutApi';
import type { CheckoutAddressFormData } from '../schemas';

/** Turns the cart + delivery form into the backend's checkout-session request. */
export const buildCheckoutRequest = (
    items: CartItem[],
    restaurant: Pick<Restaurant, '_id' | 'deliveryPrice'>,
    form: CheckoutAddressFormData,
    gstPercent: number,
): CheckoutSessionRequest => ({
    cartItems: items.map((item) => ({
        menuItemId: item._id,
        name: item.name,
        quantity: item.quantity.toString(),
        price: 0,
    })),
    restaurantId: restaurant._id,
    deliveryDetails: {
        name: form.name,
        email: form.email ?? '',
        mobileNumber: form.mobileNumber,
        countryCode: form.countryCode,
        buildingName: form.buildingName || '',
        floor: form.floor || '',
        unitNumber: form.unitNumber || '',
        deliveryInstruction: form.deliveryInstruction,
        fullName: form.fullName || '',
        lat: form.lat || 0,
        lng: form.lng || 0,
    },
    gst: gstPercent,
    deliveryfee: restaurant.deliveryPrice,
});
