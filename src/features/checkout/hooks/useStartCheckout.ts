import { useCart } from '@/features/cart';
import type { Restaurant } from '@/types';
import { useCreateCheckoutSession } from '../api/useCheckoutApi';
import { buildCheckoutRequest } from '../lib/buildCheckoutRequest';
import type { CheckoutAddressFormData } from '../schemas';

/** Navigation to the Stripe-hosted page; a seam so tests can observe the redirect. */
export const redirectTo = {
    assign: (url: string) => window.location.assign(url),
};

/**
 * Checks out the current cart for `restaurant`: creates a Stripe session from the cart and the
 * delivery form, then leaves the app for Stripe. Errors are toasted by the mutation.
 */
export const useStartCheckout = (restaurant: Pick<Restaurant, '_id' | 'deliveryPrice'>) => {
    const cart = useCart();
    const { createCheckoutSession, isLoading } = useCreateCheckoutSession();

    const canCheckout = cart.items.length > 0 && cart.restaurantId === restaurant._id;

    const startCheckout = async (form: CheckoutAddressFormData) => {
        if (!canCheckout) return;
        const request = buildCheckoutRequest(cart.items, restaurant, form, cart.gstPercent);
        try {
            const { url } = await createCheckoutSession(request);
            redirectTo.assign(url);
        } catch {
            // Already reported by the mutation's onError toast; stay on the page.
        }
    };

    return { startCheckout, canCheckout, isLoading };
};
