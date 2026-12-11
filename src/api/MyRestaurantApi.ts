import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuthedApi } from '@/shared/api';
import { Order, Restaurant } from '@/types';

export const myRestaurantKeys = {
    all: ['myRestaurant'] as const,
    detail: () => [...myRestaurantKeys.all, 'detail'] as const,
    orders: () => [...myRestaurantKeys.all, 'orders'] as const,
};

export const useCreateMyRestaurant = () => {
    const api = useAuthedApi();

    const { mutate: createRestaurant, isPending } = useMutation({
        mutationFn: (restaurantFormData: FormData) =>
            api<Restaurant>('/api/my/restaurant', { method: 'POST', body: restaurantFormData }),
        onSuccess: () => {
            toast.success('Restaurant Created.');
        },
        onError: () => {
            toast.error('Unable to create restaurant');
        },
    });

    return { createRestaurant, isLoading: isPending };
};

export const useGetMyRestaurant = () => {
    const api = useAuthedApi();

    const { data: restaurant, isLoading } = useQuery({
        queryKey: myRestaurantKeys.detail(),
        queryFn: ({ signal }) => api<Restaurant>('/api/my/restaurant', { signal }),
    });

    return { restaurant, isLoading };
};

export const useUpdateRestaurant = () => {
    const api = useAuthedApi();

    const { mutate: updateRestaurant, isPending } = useMutation({
        mutationFn: (restaurantFormData: FormData) =>
            api<Restaurant>('/api/my/restaurant', { method: 'PUT', body: restaurantFormData }),
        onSuccess: () => {
            toast.success('Restaurant Updated.');
        },
        onError: () => {
            toast.error('Unable to update restaurant');
        },
    });

    return { updateRestaurant, isLoading: isPending };
};

export const useGetMyRestaurantOrders = () => {
    const api = useAuthedApi();

    const { data: orders, isLoading } = useQuery({
        queryKey: myRestaurantKeys.orders(),
        queryFn: ({ signal }) => api<Order[]>('/api/my/restaurant/order', { signal }),
    });

    return { orders, isLoading };
};

type UpdateOrderStatusRequest = {
    orderId: string;
    status: string;
};

export const useMyRestaurantUpdate = () => {
    const api = useAuthedApi();

    const { mutateAsync: updateRestaurantStatus, isPending } = useMutation({
        mutationFn: ({ orderId, status }: UpdateOrderStatusRequest) =>
            api<Restaurant>(`/api/my/restaurant/order/${orderId}/status`, {
                method: 'PATCH',
                body: { status },
            }),
        onSuccess: () => {
            toast.success('Order updated');
        },
        onError: () => {
            toast.error('An error occurred while updating the order');
        },
    });

    return { updateRestaurantStatus, isLoading: isPending };
};
