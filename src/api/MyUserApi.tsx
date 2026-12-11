import { env } from '@/shared/config/env';
import { User } from '@/types';
import { useAuth0 } from '@auth0/auth0-react';
import { useMutation, useQuery } from 'react-query';
import { toast } from 'sonner';

const API_BASE_URL = env.apiBaseUrl;

export const useGetUser = () => {
    const { getAccessTokenSilently } = useAuth0();

    const getUserRequest = async (): Promise<User> => {
        const accessToken = await getAccessTokenSilently();
        const res = await fetch(`${API_BASE_URL}/api/my/user`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
        });
        if (!res.ok) throw new Error('Failed to get user');
        return res.json();
    };

    const { data: currentUser, isLoading } = useQuery('fetchCurrentUser', getUserRequest, {
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    return { currentUser, isLoading };
};

type CreateUserRequest = {
    auth0Id: string;
    email: string;
};

export const useCreateMyUser = () => {
    const { getAccessTokenSilently } = useAuth0();

    const createMyUserRequest = async (user: CreateUserRequest) => {
        const accessToken = await getAccessTokenSilently();
        const response = await fetch(`${API_BASE_URL}/api/my/user`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(user),
        });
        if (!response) throw new Error('Failed to create user');
        return response.json();
    };

    const {
        mutateAsync: createUser,
        isLoading,
        isError,
        isSuccess,
    } = useMutation(createMyUserRequest);

    return { createUser, isLoading, isError, isSuccess };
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
    const { getAccessTokenSilently } = useAuth0();

    const updateUserData = async (formData: UpdateUserRequest) => {
        const accessToken = await getAccessTokenSilently();
        const res = await fetch(`${API_BASE_URL}/api/my/user`, {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
        });
        if (!res.ok) throw new Error('Fail to update user');
        return res.json();
    };

    const { mutateAsync: updateUser, isLoading } = useMutation(updateUserData, {
        onSuccess: () => {
            toast.success('Profile updated successfully!');
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    return { updateUser, isLoading };
};
