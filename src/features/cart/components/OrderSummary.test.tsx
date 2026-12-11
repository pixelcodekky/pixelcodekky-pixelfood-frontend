import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { makeRestaurant } from '@/test/fixtures/restaurant';
import { renderWithProviders } from '@/test/utils';
import type { CartState } from '../types';
import OrderSummary from './OrderSummary';

const cart: CartState = {
    restaurantId: 'r1',
    items: [
        { _id: 'm1', name: 'Chicken Rice', price: 450, quantity: 2 },
        { _id: 'm2', name: 'Laksa', price: 600, quantity: 1 },
    ],
};

const setup = () =>
    renderWithProviders(<OrderSummary restaurant={makeRestaurant({ deliveryPrice: 300 })} />, {
        preloadedState: { cart },
    });

describe('OrderSummary', () => {
    it('lists each cart line with its line total', () => {
        setup();
        expect(screen.getByText('Chicken Rice')).toBeInTheDocument();
        expect(screen.getByText('S$9.00')).toBeInTheDocument();
        expect(screen.getByText('Laksa')).toBeInTheDocument();
        expect(screen.getByText('S$6.00')).toBeInTheDocument();
    });

    it('shows subtotal, delivery, GST at the configured rate, and total incl. GST', () => {
        setup();
        const row = (label: string) => screen.getByText(label).parentElement as HTMLElement;
        expect(within(row('Sub-charge')).getByText('S$15.00')).toBeInTheDocument();
        expect(within(row('Delivery fee')).getByText('S$3.00')).toBeInTheDocument();
        expect(within(row('GST (9% exclusive)')).getByText('S$1.62')).toBeInTheDocument();
        expect(within(row('Total')).getByText('S$19.62')).toBeInTheDocument();
    });

    it('removes a line with its accessible remove button', async () => {
        const { store } = setup();
        await userEvent.click(screen.getByRole('button', { name: 'Remove Laksa' }));
        expect(screen.queryByText('Laksa')).not.toBeInTheDocument();
        expect(store.getState().cart.items.map((i) => i._id)).toEqual(['m1']);
    });

    it('shows an empty state with no totals when the cart is empty', () => {
        renderWithProviders(<OrderSummary restaurant={makeRestaurant({ deliveryPrice: 300 })} />, {
            preloadedState: { cart: { restaurantId: null, items: [] } },
        });
        expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
        expect(screen.queryByText('Total')).not.toBeInTheDocument();
        expect(screen.queryByText(/S\$/)).not.toBeInTheDocument();
    });
});
