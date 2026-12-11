import { useAuth0 } from '@auth0/auth0-react';
import { useCallback } from 'react';
import { apiRequest, type RequestOptions } from './apiClient';

/** `apiRequest` with the current user's Auth0 access token attached. */
export const useAuthedApi = () => {
    const { getAccessTokenSilently } = useAuth0();

    return useCallback(
        async <T>(path: string, options: Omit<RequestOptions, 'token'> = {}): Promise<T> => {
            const token = await getAccessTokenSilently();
            return apiRequest<T>(path, { ...options, token });
        },
        [getAccessTokenSilently],
    );
};
