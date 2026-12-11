import { useAuth0 } from '@auth0/auth0-react';
import { waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { mockAuth0 } from '@/test/auth0';
import { makeOrder } from '@/test/fixtures/order';
import { server } from '@/test/msw/server';
import { renderHookWithProviders } from '@/test/utils';
import { useGetMyOrders } from './useOrdersApi';

vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));

describe('useGetMyOrders', () => {
    it('loads the signed-in customer’s orders with the access token', async () => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
        let auth: string | null = null;
        server.use(
            http.get('http://api.test/api/order', ({ request }) => {
                auth = request.headers.get('authorization');
                return HttpResponse.json([makeOrder()]);
            }),
        );
        const { result } = renderHookWithProviders(() => useGetMyOrders());
        await waitFor(() => expect(result.current.orders).toHaveLength(1));
        expect(auth).toBe('Bearer test-token');
    });
});
