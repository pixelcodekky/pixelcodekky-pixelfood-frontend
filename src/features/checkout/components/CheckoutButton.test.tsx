import { useAuth0 } from '@auth0/auth0-react';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CartState } from '@/features/cart';
import { mockAuth0 } from '@/test/auth0';
import { makeAddress } from '@/test/fixtures/address';
import { makeUser } from '@/test/fixtures/user';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/utils';
import { redirectTo } from '../hooks/useStartCheckout';
import CheckoutButton from './CheckoutButton';

vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));

const API = 'http://api.test';
const restaurant = { _id: 'r1', deliveryPrice: 300 };
const cart: CartState = {
    restaurantId: 'r1',
    items: [{ _id: 'm1', name: 'Chicken Rice', price: 450, quantity: 2 }],
};
const location = {
    value: 'Tampines',
    key: 'k',
    full_value: '123 Tampines Street 11, Singapore',
    lat: 1.3536,
    lng: 103.9447,
};

const renderButton = (cartState: CartState = cart) =>
    renderWithProviders(<CheckoutButton restaurant={restaurant} />, {
        route: '/detail/r1',
        preloadedState: { cart: cartState, profile: location },
    });

describe('CheckoutButton', () => {
    let assign: ReturnType<typeof vi.spyOn>;
    beforeEach(() => {
        assign = vi.spyOn(redirectTo, 'assign').mockImplementation(() => {});
    });
    afterEach(() => assign.mockRestore());

    it('asks guests to log in and returns them to this page', async () => {
        const auth = mockAuth0({ isAuthenticated: false });
        vi.mocked(useAuth0).mockReturnValue(auth);
        renderButton();

        await userEvent.click(screen.getByRole('button', { name: 'Log in to Check out' }));

        expect(auth.loginWithRedirect).toHaveBeenCalledWith({
            appState: { returnTo: '/detail/r1' },
        });
    });

    it('disables guest log-in to check out while the cart is empty', () => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: false }));
        renderButton({ restaurantId: null, items: [] });
        expect(screen.getByRole('button', { name: 'Log in to Check out' })).toBeDisabled();
    });

    describe('logged in', () => {
        let sessionBody: Record<string, unknown> | undefined;

        beforeEach(() => {
            vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
            sessionBody = undefined;
            server.use(
                http.get(`${API}/api/my/user`, () => HttpResponse.json(makeUser())),
                http.get(`${API}/api/my/address`, () =>
                    HttpResponse.json([
                        makeAddress({ _id: 'other', fullName: 'Somewhere else' }),
                        makeAddress({
                            _id: 'a1',
                            fullName: '123 Tampines Street 11, Singapore',
                            buildingName: 'Block 123',
                            deliveryInstruction: 'Leave at door',
                        }),
                    ]),
                ),
                http.post(
                    `${API}/api/order/checkout/create-checkout-session`,
                    async ({ request }) => {
                        sessionBody = (await request.json()) as Record<string, unknown>;
                        return HttpResponse.json({ url: 'https://checkout.stripe.test/s/abc' });
                    },
                ),
            );
        });

        it('prefills the saved address for the delivery location and pays via Stripe', async () => {
            renderButton();

            await userEvent.click(
                await screen.findByRole('button', { name: 'Review address and Checkout' }),
            );
            const dialog = await screen.findByRole('dialog');
            expect(within(dialog).getByPlaceholderText('HDB, Condo, Landed')).toHaveValue(
                'Block 123',
            );

            await userEvent.click(
                within(dialog).getByRole('button', { name: 'Continue to Payment' }),
            );

            await vi.waitFor(() =>
                expect(assign).toHaveBeenCalledWith('https://checkout.stripe.test/s/abc'),
            );
            expect(sessionBody).toMatchObject({
                restaurantId: 'r1',
                deliveryDetails: {
                    name: 'Tan Ah Kow',
                    mobileNumber: 91234567,
                    buildingName: 'Block 123',
                    deliveryInstruction: 'Leave at door',
                    lat: 1.3536,
                    lng: 103.9447,
                },
            });
        });

        it('is disabled when the cart is empty', async () => {
            renderButton({ restaurantId: null, items: [] });
            expect(
                await screen.findByRole('button', { name: 'Review address and Checkout' }),
            ).toBeDisabled();
        });
    });
});
