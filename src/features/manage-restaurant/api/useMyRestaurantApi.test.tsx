import { useAuth0 } from '@auth0/auth0-react';
import { act, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Order } from '@/features/orders';
import type { Restaurant } from '@/features/restaurants';

import { mockAuth0 } from '@/test/auth0';
import { makeOrder } from '@/test/fixtures/order';
import { makeRestaurant } from '@/test/fixtures/restaurant';
import { server } from '@/test/msw/server';
import { renderHookWithProviders } from '@/test/utils';
import {
    useGetMyRestaurant,
    useGetMyRestaurantOrders,
    useUpdateOrderStatus,
    useUpdateRestaurant,
} from './useMyRestaurantApi';

vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const API = 'http://api.test';

describe('owner restaurant hooks', () => {
    beforeEach(() => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
    });

    it('saving the restaurant sends multipart data and refetches it', async () => {
        let restaurant: Restaurant = makeRestaurant({ restaurantName: 'Old Name' });
        let contentType: string | null = null;
        server.use(
            http.get(`${API}/api/my/restaurant`, () => HttpResponse.json(restaurant)),
            http.put(`${API}/api/my/restaurant`, async ({ request }) => {
                contentType = request.headers.get('content-type');
                const name = (await request.formData()).get('restaurantName') as string;
                restaurant = { ...restaurant, restaurantName: name };
                return HttpResponse.json(restaurant);
            }),
        );
        const { result } = renderHookWithProviders(() => ({
            mine: useGetMyRestaurant(),
            update: useUpdateRestaurant(),
        }));
        await waitFor(() =>
            expect(result.current.mine.restaurant?.restaurantName).toBe('Old Name'),
        );

        const body = new FormData();
        body.append('restaurantName', 'New Name');
        act(() => result.current.update.updateRestaurant(body));

        await waitFor(() =>
            expect(result.current.mine.restaurant?.restaurantName).toBe('New Name'),
        );
        expect(contentType).toMatch(/^multipart\/form-data/);
    });

    it('changing an order status patches it and refetches the orders', async () => {
        let orders: Order[] = [makeOrder({ _id: 'o1', status: 'paid' })];
        let patched: unknown;
        server.use(
            http.get(`${API}/api/my/restaurant/order`, () => HttpResponse.json(orders)),
            http.patch(`${API}/api/my/restaurant/order/:id/status`, async ({ request, params }) => {
                patched = { id: params.id, ...((await request.json()) as object) };
                orders = orders.map((o) => ({ ...o, status: 'inProgress' as const }));
                return HttpResponse.json(orders[0]);
            }),
        );
        const { result } = renderHookWithProviders(() => ({
            orders: useGetMyRestaurantOrders(),
            update: useUpdateOrderStatus(),
        }));
        await waitFor(() => expect(result.current.orders.orders?.[0].status).toBe('paid'));

        await act(() =>
            result.current.update.updateRestaurantStatus({ orderId: 'o1', status: 'inProgress' }),
        );

        expect(patched).toEqual({ id: 'o1', status: 'inProgress' });
        await waitFor(() => expect(result.current.orders.orders?.[0].status).toBe('inProgress'));
    });
});
