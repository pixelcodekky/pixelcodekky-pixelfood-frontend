import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { restaurantKeys } from '@/features/restaurants';
import { useAuthedApi } from '@/shared/api';
import type { Order, OrderStatus } from '@/features/orders';
import type { Restaurant } from '@/features/restaurants';

import { myRestaurantKeys } from './queryKeys';

/**
 * After the owner saves their restaurant, refresh their own copy and every public restaurant
 * query (search results and detail pages show the menu, prices and delivery fee).
 */
const useInvalidateRestaurant = () => {
    const queryClient = useQueryClient();
    return () =>
        Promise.all([
            queryClient.invalidateQueries({ queryKey: myRestaurantKeys.detail() }),
            queryClient.invalidateQueries({ queryKey: restaurantKeys.all }),
        ]);
};

export const useCreateMyRestaurant = () => {
    const api = useAuthedApi();
    const invalidate = useInvalidateRestaurant();

    const { mutate: createRestaurant, isPending } = useMutation({
        mutationFn: (restaurantFormData: FormData) =>
            api<Restaurant>('/api/my/restaurant', { method: 'POST', body: restaurantFormData }),
        onSuccess: () => {
            toast.success('Restaurant Created.');
            return invalidate();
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
    const invalidate = useInvalidateRestaurant();

    const { mutate: updateRestaurant, isPending } = useMutation({
        mutationFn: (restaurantFormData: FormData) =>
            api<Restaurant>('/api/my/restaurant', { method: 'PUT', body: restaurantFormData }),
        onSuccess: () => {
            toast.success('Restaurant Updated.');
            return invalidate();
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
    status: OrderStatus;
};

export const useUpdateOrderStatus = () => {
    const api = useAuthedApi();
    const queryClient = useQueryClient();

    const { mutateAsync: updateRestaurantStatus, isPending } = useMutation({
        mutationFn: ({ orderId, status }: UpdateOrderStatusRequest) =>
            api<Order>(`/api/my/restaurant/order/${orderId}/status`, {
                method: 'PATCH',
                body: { status },
            }),
        onSuccess: () => {
            toast.success('Order updated');
            return queryClient.invalidateQueries({ queryKey: myRestaurantKeys.orders() });
        },
        onError: () => {
            toast.error('An error occurred while updating the order');
        },
    });

    return { updateRestaurantStatus, isLoading: isPending };
};
