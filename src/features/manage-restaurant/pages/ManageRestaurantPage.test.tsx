import { useAuth0 } from '@auth0/auth0-react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockAuth0 } from '@/test/auth0';
import { makeOrder } from '@/test/fixtures/order';
import { makeRestaurant } from '@/test/fixtures/restaurant';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/utils';
import { ManageRestaurantPage } from './ManageRestaurantPage';

vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));

const API = 'http://api.test';

describe('ManageRestaurantPage', () => {
    beforeEach(() => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
        server.use(
            http.get(`${API}/api/my/restaurant`, () =>
                HttpResponse.json(makeRestaurant({ imageUrl: 'https://img.test/r1.png' })),
            ),
            http.get(`${API}/api/my/restaurant/order`, () =>
                HttpResponse.json([
                    makeOrder({
                        _id: 'o1',
                        deliveryDetails: { ...makeOrder().deliveryDetails, name: 'Ah Kow' },
                    }),
                    makeOrder({
                        _id: 'o2',
                        deliveryDetails: { ...makeOrder().deliveryDetails, name: 'Mei Ling' },
                    }),
                ]),
            ),
        );
    });

    it('lists incoming orders', async () => {
        renderWithProviders(<ManageRestaurantPage />);
        expect(await screen.findByRole('heading', { name: '2 active orders' })).toBeInTheDocument();
        expect(screen.getByText('Ah Kow')).toBeInTheDocument();
        expect(screen.getByText('Mei Ling')).toBeInTheDocument();
    });

    it('shows the restaurant form in the manage tab with prices in dollars', async () => {
        renderWithProviders(<ManageRestaurantPage />);
        await userEvent.click(screen.getByRole('tab', { name: 'Manage Restaurant' }));
        await waitFor(() => expect(screen.getByDisplayValue('Test Kitchen')).toBeInTheDocument());
        expect(screen.getByLabelText('Delivery Price (SGD)')).toHaveValue('3');
        expect(screen.getByDisplayValue('4.5')).toBeInTheDocument(); // Chicken Rice 450 cents
    });
});
