import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuthedApi } from '@/shared/api';

export type CheckoutSessionRequest = {
    cartItems: {
        menuItemId: string;
        name: string;
        quantity: string;
        /** Ignored by the backend, which prices items from its own menu data. */
        price: number;
    }[];
    deliveryDetails: {
        email: string;
        name: string;
        mobileNumber: number;
        countryCode: string;
        buildingName: string;
        floor: string;
        unitNumber: string;
        deliveryInstruction: string;
        fullName: string;
        lat: number;
        lng: number;
    };
    restaurantId: string;
    /** GST percentage, e.g. 9 */
    gst: number;
    /** Delivery fee in cents */
    deliveryfee: number;
};

export type CheckoutSessionResponse = { url: string };

/** Creates a Stripe-hosted checkout session; the response holds the Stripe URL. */
export const useCreateCheckoutSession = () => {
    const api = useAuthedApi();

    const { mutateAsync: createCheckoutSession, isPending } = useMutation({
        mutationFn: (request: CheckoutSessionRequest) =>
            api<CheckoutSessionResponse>('/api/order/checkout/create-checkout-session', {
                method: 'POST',
                body: request,
            }),
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    return { createCheckoutSession, isLoading: isPending };
};
