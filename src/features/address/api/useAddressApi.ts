import { useAuth0 } from '@auth0/auth0-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuthedApi } from '@/shared/api';
import type { UserAddress } from '../types';

import { addressKeys } from './queryKeys';

/** Any address change makes every cached address list/detail stale. */
const useInvalidateAddresses = () => {
    const queryClient = useQueryClient();
    return () => queryClient.invalidateQueries({ queryKey: addressKeys.all });
};

export const useCreateAddress = () => {
    const api = useAuthedApi();
    const invalidate = useInvalidateAddresses();

    const {
        isPending,
        isSuccess,
        mutate: createAddress,
    } = useMutation({
        mutationFn: (address: FormData) =>
            api<UserAddress>('/api/my/address', { method: 'POST', body: address }),
        onSuccess: () => {
            toast.success('New address has been added');
            return invalidate();
        },
        onError: () => {
            toast.error('Error creating address');
        },
    });

    return { isLoading: isPending, isSuccess, createAddress };
};

export const useUpdateAddress = () => {
    const api = useAuthedApi();
    const invalidate = useInvalidateAddresses();

    const {
        isPending,
        isSuccess,
        mutate: updateAddress,
    } = useMutation({
        mutationFn: (address: FormData) =>
            api<UserAddress>('/api/my/address', { method: 'PUT', body: address }),
        onSuccess: () => {
            toast.success('Address has been updated');
            return invalidate();
        },
        onError: () => {
            toast.error('Error updating address');
        },
    });

    return { isLoading: isPending, isSuccess, updateAddress };
};

/** All saved addresses, or the one with `Id` (the API returns an array either way). */
export const useGetUserAddress = (Id = '') => {
    const api = useAuthedApi();
    const { isAuthenticated } = useAuth0();

    const {
        isError,
        isLoading,
        data: getAddress,
    } = useQuery({
        queryKey: Id ? addressKeys.detail(Id) : addressKeys.list(),
        queryFn: ({ signal }) =>
            api<UserAddress[]>(Id ? `/api/my/address/${Id}` : '/api/my/address', { signal }),
        enabled: isAuthenticated,
        meta: { errorMessage: 'Error getting address' },
    });

    return { isLoading, isError, getAddress };
};

export const useRemoveAddress = () => {
    const api = useAuthedApi();
    const invalidate = useInvalidateAddresses();

    const { isPending, mutate: removeUserAddress } = useMutation({
        mutationFn: (Id: string) => api<void>(`/api/my/address/${Id}`, { method: 'DELETE' }),
        onSuccess: () => invalidate(),
        onError: () => {
            toast.error('Error removing address');
        },
    });

    return { isLoading: isPending, removeUserAddress };
};
