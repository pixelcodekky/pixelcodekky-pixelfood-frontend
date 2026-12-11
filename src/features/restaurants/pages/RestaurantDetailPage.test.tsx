import { useAuth0 } from '@auth0/auth0-react';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CartState } from '@/features/cart';
import { mockAuth0 } from '@/test/auth0';
import { makeRestaurant } from '@/test/fixtures/restaurant';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/utils';
import RestaurantDetailPage from './RestaurantDetailPage';

vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));

const API = 'http://api.test';
const restaurant = makeRestaurant({ _id: 'r1', deliveryPrice: 300 }); // Chicken Rice 4.50, Laksa 6.00

const profile = {
    value: 'Marina Bay',
    key: 'k1',
    full_value: 'Marina Bay, Singapore',
    lat: 1.2834,
    lng: 103.8607,
};

const renderPage = (cart?: CartState, hasLocation = true) =>
    renderWithProviders(
        <Routes>
            <Route path="/" element={<h1>Home</h1>} />
            <Route path="/search" element={<h1>Search results</h1>} />
            <Route path="/detail/:restaurantId" element={<RestaurantDetailPage />} />
        </Routes>,
        {
            initialEntries: ['/search', '/detail/r1'],
            preloadedState: {
                profile: hasLocation ? profile : { ...profile, full_value: '' },
                ...(cart ? { cart } : {}),
            },
        },
    );

/** Desktop order summary rows: label -> value text. */
const summaryValue = (label: string) =>
    (screen.getByText(label).parentElement as HTMLElement).lastElementChild?.textContent;

const addButtonFor = (itemName: string) => {
    const card = screen.getByRole('heading', { name: itemName }).closest('li') as HTMLElement;
    const buttons = within(card).getAllByRole('button');
    return { plus: buttons[buttons.length - 1], minus: buttons[0] };
};

describe('RestaurantDetailPage', () => {
    let detailRequestUrl: URL | undefined;

    beforeEach(() => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: false }));
        detailRequestUrl = undefined;
        server.use(
            http.get(`${API}/api/restaurant/r1`, ({ request }) => {
                detailRequestUrl = new URL(request.url);
                return HttpResponse.json(restaurant);
            }),
            http.get(`${API}/api/geocoder/staticmap/:lat/:lng`, () =>
                HttpResponse.json({ payload: '' }),
            ),
        );
    });

    it('loads the restaurant for the delivery location and shows its menu', async () => {
        renderPage();

        expect(await screen.findByRole('heading', { name: 'Chicken Rice' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Laksa' })).toBeInTheDocument();
        expect(detailRequestUrl?.searchParams.get('latitude')).toBe('1.2834');
        expect(detailRequestUrl?.searchParams.get('longitude')).toBe('103.8607');
    });

    it('adds and removes items, updating totals incl. delivery and 9% GST', async () => {
        const { store } = renderPage();
        await screen.findByRole('heading', { name: 'Chicken Rice' });

        await userEvent.click(addButtonFor('Chicken Rice').plus);
        await userEvent.click(addButtonFor('Chicken Rice').plus);
        await userEvent.click(addButtonFor('Laksa').plus);

        // 2 x 4.50 + 6.00 = 15.00; + 3.00 delivery = 18.00; GST 9% = 1.62; total 19.62
        expect(summaryValue('Sub-charge')).toBe('S$15.00');
        expect(summaryValue('Delivery fee')).toBe('S$3.00');
        expect(summaryValue('GST (9% exclusive)')).toBe('S$1.62');
        expect(summaryValue('Total')).toBe('S$19.62');
        expect(store.getState().cart.restaurantId).toBe('r1');

        await userEvent.click(addButtonFor('Chicken Rice').minus);
        expect(summaryValue('Sub-charge')).toBe('S$10.50');

        await userEvent.click(screen.getByRole('button', { name: 'Remove Laksa' }));
        expect(summaryValue('Sub-charge')).toBe('S$4.50');
        expect(store.getState().cart.items).toEqual([
            { _id: 'm1', name: 'Chicken Rice', price: 450, quantity: 1 },
        ]);
    });

    it('asks before replacing a cart from another restaurant; OK starts a new cart', async () => {
        const otherCart: CartState = {
            restaurantId: 'other',
            items: [{ _id: 'x1', name: 'Nasi Lemak', price: 500, quantity: 2 }],
        };
        const { store } = renderPage(otherCart);

        const dialog = await screen.findByRole('dialog', { name: 'Start a new order?' });
        // Menu doesn't show the other restaurant's quantities
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();

        await userEvent.click(within(dialog).getByRole('button', { name: 'OK' }));

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(store.getState().cart).toEqual({ restaurantId: null, items: [] });
    });

    it('Cancel keeps the other cart and goes back', async () => {
        const otherCart: CartState = {
            restaurantId: 'other',
            items: [{ _id: 'x1', name: 'Nasi Lemak', price: 500, quantity: 2 }],
        };
        const { store } = renderPage(otherCart);

        const dialog = await screen.findByRole('dialog', { name: 'Start a new order?' });
        await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));

        expect(await screen.findByRole('heading', { name: 'Search results' })).toBeInTheDocument();
        expect(store.getState().cart).toEqual(otherCart);
    });

    it('asks guests to log in before checkout', async () => {
        renderPage();
        await screen.findByRole('heading', { name: 'Chicken Rice' });
        expect(screen.getByRole('button', { name: 'Log in to Check out' })).toBeInTheDocument();
    });

    it('redirects home when no delivery location is set', async () => {
        renderPage(undefined, false);
        expect(await screen.findByRole('heading', { name: 'Home' })).toBeInTheDocument();
    });
});
