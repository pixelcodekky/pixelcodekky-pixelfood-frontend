import { useQuery } from '@tanstack/react-query';
import { useAuthedApi } from '@/shared/api';
import { Order } from '@/types';

export const orderKeys = {
    all: ['orders'] as const,
    mine: () => [...orderKeys.all, 'mine'] as const,
};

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
