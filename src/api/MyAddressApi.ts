import { useAuth0 } from '@auth0/auth0-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuthedApi } from '@/shared/api';
import { UserAddress } from '@/types';

export const addressKeys = {
    all: ['addresses'] as const,
    list: () => [...addressKeys.all, 'list'] as const,
    detail: (id: string) => [...addressKeys.all, 'detail', id] as const,
};

export const useCreateAddress = () => {
    const api = useAuthedApi();

    const {
        isPending,
        isSuccess,
        mutate: createAddress,
    } = useMutation({
        mutationFn: (address: FormData) =>
            api<UserAddress>('/api/my/address', { method: 'POST', body: address }),
        onSuccess: () => {
            toast.success('New address has been added');
        },
        onError: () => {
            toast.error('Error creating address');
        },
    });

    return { isLoading: isPending, isSuccess, createAddress };
};

export const useUpdateAddress = () => {
    const api = useAuthedApi();

    const {
        isPending,
        isSuccess,
        mutate: updateAddress,
    } = useMutation({
        mutationFn: (address: FormData) =>
            api<UserAddress>('/api/my/address', { method: 'PUT', body: address }),
        onSuccess: () => {
            toast.success('Address has been updated');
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
        refetch,
    } = useQuery({
        queryKey: Id ? addressKeys.detail(Id) : addressKeys.list(),
        queryFn: ({ signal }) =>
            api<UserAddress[]>(Id ? `/api/my/address/${Id}` : '/api/my/address', { signal }),
        enabled: isAuthenticated,
        meta: { errorMessage: 'Error getting address' },
    });

    return { isLoading, isError, getAddress, refetch };
};

export const useRemoveAddress = () => {
    const api = useAuthedApi();

    const { isPending, mutate: removeUserAddress } = useMutation({
        mutationFn: (Id: string) => api<void>(`/api/my/address/${Id}`, { method: 'DELETE' }),
        onError: () => {
            toast.error('Error removing address');
        },
    });

    return { isLoading: isPending, removeUserAddress };
};
