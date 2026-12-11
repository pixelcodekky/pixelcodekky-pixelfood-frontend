import { useAuth0 } from '@auth0/auth0-react';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Order } from '../types';

import { mockAuth0 } from '@/test/auth0';
import { makeOrder } from '@/test/fixtures/order';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/utils';
import OrderStatusPage from './OrderStatusPage';

vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));

const renderPage = (orders: Order[] | 'error') => {
    server.use(
        http.get('http://api.test/api/order', () =>
            orders === 'error'
                ? HttpResponse.json({ message: 'boom' }, { status: 500 })
                : HttpResponse.json(orders),
        ),
    );
    return renderWithProviders(
        <Routes>
            <Route path="/order_status" element={<OrderStatusPage />} />
            <Route path="/order/:orderId/track" element={<h1>Tracking</h1>} />
        </Routes>,
        { route: '/order_status' },
    );
};

describe('OrderStatusPage', () => {
    beforeEach(() => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
    });

    it('shows each order with its status and correctly formatted amounts', async () => {
        renderPage([makeOrder()]);

        expect(await screen.findByText('In Progress')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: /order details/i }));

        const row = (label: string) => screen.getByText(label).parentElement as HTMLElement;
        expect(within(row('Sub-charge')).getByText('S$15.00')).toBeInTheDocument(); // was "S$ 1500"
        expect(within(row('Delivery fee')).getByText('S$3.00')).toBeInTheDocument();
        expect(within(row('GST (9% incl.)')).getByText('S$1.62')).toBeInTheDocument();
        expect(screen.getByText('S$19.62')).toBeInTheDocument();
        expect(screen.getByText('S$9.00')).toBeInTheDocument(); // 2 × Chicken Rice
    });

    it('tracks an active order and shows delivery details for a delivered one', async () => {
        renderPage([makeOrder({ _id: 'o1' }), makeOrder({ _id: 'o2', status: 'delivered' })]);

        expect(
            await screen.findByRole('button', { name: /view delivery details/i }),
        ).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: /track order/i }));
        expect(await screen.findByRole('heading', { name: 'Tracking' })).toBeInTheDocument();
    });

    it('shows an empty state', async () => {
        renderPage([]);
        expect(await screen.findByText('No orders found.')).toBeInTheDocument();
    });

    it('shows an error when orders cannot be loaded', async () => {
        renderPage('error');
        expect(
            await screen.findByText(
                'Failed to load orders. Please try again.',
                {},
                { timeout: 4000 },
            ),
        ).toBeInTheDocument();
    });
});
