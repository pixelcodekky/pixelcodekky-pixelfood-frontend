import { useAuth0 } from '@auth0/auth0-react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockAuth0 } from '@/test/auth0';
import { makeOrder } from '@/test/fixtures/order';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/utils';
import OrderTrackingPage from './OrderTrackingPage';

vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));
// The route map needs WebGL (mapbox-gl)
vi.mock('../components/OrderTrackingMap', () => ({ default: () => <p>route map</p> }));

const renderAt = (orderId: string) => {
    server.use(http.get('http://api.test/api/order', () => HttpResponse.json([makeOrder()])));
    return renderWithProviders(
        <Routes>
            <Route path="/order/:orderId/track" element={<OrderTrackingPage />} />
            <Route path="/order_status" element={<h1>All orders</h1>} />
        </Routes>,
        { route: `/order/${orderId}/track` },
    );
};

describe('OrderTrackingPage', () => {
    beforeEach(() => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
    });

    it('shows status, ETA, route, delivery address and totals for the order', async () => {
        renderAt('o1');

        expect(await screen.findByText('route map')).toBeInTheDocument();
        expect(screen.getAllByText('In Progress').length).toBeGreaterThan(0);
        expect(screen.getByText('12:30')).toBeInTheDocument();
        expect(screen.getByText('Block 123, 05, 12')).toBeInTheDocument();
        expect(screen.getByText('GST (9% incl.)')).toBeInTheDocument();
        expect(screen.getByText('S$1.62')).toBeInTheDocument();
        expect(screen.getByText('S$19.62')).toBeInTheDocument();
    });

    it('handles an unknown order and links back to all orders', async () => {
        renderAt('nope');

        expect(await screen.findByText('Order not found.')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Back to Orders' }));
        expect(await screen.findByRole('heading', { name: 'All orders' })).toBeInTheDocument();
    });
});
