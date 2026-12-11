import { useAuth0 } from '@auth0/auth0-react';
import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { createQueryClient } from '@/app/queryClient';
import { mockAuth0 } from '@/test/auth0';
import { server } from '@/test/msw/server';
import { useCreateMyUser, useGetUser, useUpdateMyUser } from './useUserApi';

vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));

const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={createQueryClient({ retry: false })}>
        {children}
    </QueryClientProvider>
);

describe('useGetUser', () => {
    it('does not fetch for logged-out users', () => {
        const auth = mockAuth0({ isAuthenticated: false });
        vi.mocked(useAuth0).mockReturnValue(auth);

        const { result } = renderHook(() => useGetUser(), { wrapper });

        expect(result.current.isLoading).toBe(false);
        expect(auth.getAccessTokenSilently).not.toHaveBeenCalled();
    });

    it('fetches the current user with the access token', async () => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
        let auth: string | null = null;
        server.use(
            http.get('http://api.test/api/my/user', ({ request }) => {
                auth = request.headers.get('authorization');
                return HttpResponse.json({ _id: 'u1', email: 'a@b.sg', name: 'Ah Kow' });
            }),
        );

        const { result } = renderHook(() => useGetUser(), { wrapper });

        await waitFor(() => expect(result.current.currentUser?.name).toBe('Ah Kow'));
        expect(auth).toBe('Bearer test-token');
    });
});

describe('useCreateMyUser', () => {
    it('rejects when the server responds with an error (was ignored before)', async () => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
        server.use(
            http.post('http://api.test/api/my/user', () =>
                HttpResponse.json({ message: 'Duplicate user' }, { status: 409 }),
            ),
        );

        const { result } = renderHook(() => useCreateMyUser(), { wrapper });

        await expect(
            result.current.createUser({ auth0Id: 'auth0|1', email: 'a@b.sg' }),
        ).rejects.toMatchObject({ status: 409, message: 'Duplicate user' });
    });
});

describe('useUpdateMyUser', () => {
    it('saves the profile and refetches the current user', async () => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
        let user = {
            _id: 'u1',
            email: 'a@b.sg',
            name: 'Ah Kow',
            mobileNumber: 91234567,
            countryCode: 'SG',
        };
        let body: unknown;
        server.use(
            http.get('http://api.test/api/my/user', () => HttpResponse.json(user)),
            http.put('http://api.test/api/my/user', async ({ request }) => {
                body = await request.json();
                user = { ...user, ...(body as object) };
                return HttpResponse.json(user);
            }),
        );

        const { result } = renderHook(() => ({ me: useGetUser(), update: useUpdateMyUser() }), {
            wrapper,
        });
        await waitFor(() => expect(result.current.me.currentUser?.name).toBe('Ah Kow'));

        await act(() =>
            result.current.update.updateUser({
                name: 'Tan Ah Kow',
                mobileNumber: 81234567,
                countryCode: 'SG',
            }),
        );

        expect(body).toEqual({ name: 'Tan Ah Kow', mobileNumber: 81234567, countryCode: 'SG' });
        await waitFor(() => expect(result.current.me.currentUser?.name).toBe('Tan Ah Kow'));
    });
});
