import { useQuery } from '@tanstack/react-query';
import { useAuthedApi } from '@/shared/api';
import type { Order } from '../types';

import { orderKeys } from './queryKeys';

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
