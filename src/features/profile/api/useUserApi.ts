import { useAuth0 } from '@auth0/auth0-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuthedApi } from '@/shared/api';
import type { User } from '../types';

import { userKeys } from './queryKeys';

export const useGetUser = () => {
    const api = useAuthedApi();
    const { isAuthenticated, isLoading: isAuthLoading } = useAuth0();

    const { data: currentUser, isLoading } = useQuery({
        queryKey: userKeys.me(),
        queryFn: ({ signal }) => api<User>('/api/my/user', { signal }),
        enabled: isAuthenticated,
        meta: { errorMessage: 'Failed to get user' },
    });

    return { currentUser, isLoading: isLoading || isAuthLoading };
};

type CreateUserRequest = {
    auth0Id: string;
    email: string;
};

export const useCreateMyUser = () => {
    const api = useAuthedApi();

    const {
        mutateAsync: createUser,
        isPending,
        isError,
        isSuccess,
    } = useMutation({
        mutationFn: (user: CreateUserRequest) =>
            api<User>('/api/my/user', { method: 'POST', body: user }),
    });

    return { createUser, isLoading: isPending, isError, isSuccess };
};

type UpdateUserRequest = {
    name: string;
    addressLine1?: string;
    city?: string;
    country?: string;
    mobileNumber: number;
    countryCode: string;
};

export const useUpdateMyUser = () => {
    const api = useAuthedApi();
    const queryClient = useQueryClient();

    const { mutateAsync: updateUser, isPending } = useMutation({
        mutationFn: (formData: UpdateUserRequest) =>
            api<User>('/api/my/user', { method: 'PUT', body: formData }),
        onSuccess: () => {
            toast.success('Profile updated successfully!');
            // Header menu and checkout prefill read the current user
            return queryClient.invalidateQueries({ queryKey: userKeys.all });
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    return { updateUser, isLoading: isPending };
};
