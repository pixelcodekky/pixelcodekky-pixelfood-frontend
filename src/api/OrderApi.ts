import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuthedApi } from '@/shared/api';
import { Order } from '@/types';

export const orderKeys = {
    all: ['orders'] as const,
    mine: () => [...orderKeys.all, 'mine'] as const,
};

type CheckOutSessionRequest = {
    cartItems: {
        menuItemId: string;
        name: string;
        quantity: string;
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
    gst: number;
    deliveryfee: number;
};

type CheckoutSessionResponse = { url: string };

export const useGetMyOrders = () => {
    const api = useAuthedApi();

    const {
        data: orders,
        isLoading,
        isError,
    } = useQuery({
        queryKey: orderKeys.mine(),
        queryFn: ({ signal }) => api<Order[]>('/api/order', { signal }),
    });

    return { orders, isLoading, isError };
};

export const useCreateCheckoutSession = () => {
    const api = useAuthedApi();

    const { mutateAsync: createCheckoutSession, isPending } = useMutation({
        mutationFn: (checkOutSessionRequest: CheckOutSessionRequest) =>
            api<CheckoutSessionResponse>('/api/order/checkout/create-checkout-session', {
                method: 'POST',
                body: checkOutSessionRequest,
            }),
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    return { createCheckoutSession, isLoading: isPending };
};
