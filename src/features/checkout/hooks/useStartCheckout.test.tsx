import { useAuth0 } from '@auth0/auth0-react';
import { act, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CartState } from '@/features/cart';
import { mockAuth0 } from '@/test/auth0';
import { server } from '@/test/msw/server';
import { renderHookWithProviders } from '@/test/utils';
import { redirectTo, useStartCheckout } from './useStartCheckout';

vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const API = 'http://api.test';
const SESSION = `${API}/api/order/checkout/create-checkout-session`;
const restaurant = { _id: 'r1', deliveryPrice: 300 };
const cart: CartState = {
    restaurantId: 'r1',
    items: [{ _id: 'm1', name: 'Chicken Rice', price: 450, quantity: 2 }],
};
const form = {
    name: 'Tan Ah Kow',
    mobileNumber: 91234567,
    countryCode: 'SG',
    deliveryInstruction: 'Leave at door',
};

describe('useStartCheckout', () => {
    let assign: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
        assign = vi.spyOn(redirectTo, 'assign').mockImplementation(() => {});
    });
    afterEach(() => assign.mockRestore());

    it('creates a session from the cart and redirects to Stripe', async () => {
        let body: unknown;
        let auth: string | null = null;
        server.use(
            http.post(SESSION, async ({ request }) => {
                auth = request.headers.get('authorization');
                body = await request.json();
                return HttpResponse.json({ url: 'https://checkout.stripe.test/s/abc' });
            }),
        );
        const { result } = renderHookWithProviders(() => useStartCheckout(restaurant), {
            preloadedState: { cart },
        });
        expect(result.current.canCheckout).toBe(true);

        await act(() => result.current.startCheckout(form));

        expect(assign).toHaveBeenCalledWith('https://checkout.stripe.test/s/abc');
        expect(auth).toBe('Bearer test-token');
        expect(body).toMatchObject({
            restaurantId: 'r1',
            cartItems: [{ menuItemId: 'm1', quantity: '2' }],
            gst: 9,
            deliveryfee: 300,
        });
    });

    it('toasts and stays on the page when the session fails', async () => {
        server.use(
            http.post(SESSION, () =>
                HttpResponse.json({ message: 'Restaurant closed' }, { status: 400 }),
            ),
        );
        const { result } = renderHookWithProviders(() => useStartCheckout(restaurant), {
            preloadedState: { cart },
        });

        await act(() => result.current.startCheckout(form));

        await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Restaurant closed'));
        expect(assign).not.toHaveBeenCalled();
    });

    it('cannot check out an empty cart or another restaurant’s cart', async () => {
        const other = renderHookWithProviders(() => useStartCheckout(restaurant), {
            preloadedState: { cart: { ...cart, restaurantId: 'other' } },
        });
        expect(other.result.current.canCheckout).toBe(false);

        const empty = renderHookWithProviders(() => useStartCheckout(restaurant));
        expect(empty.result.current.canCheckout).toBe(false);

        // No handler registered: a request would fail the test
        await act(() => other.result.current.startCheckout(form));
        expect(assign).not.toHaveBeenCalled();
    });
});
