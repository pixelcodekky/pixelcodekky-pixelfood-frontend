import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { getCartTotals } from '@/common/cartTotals';
import type { CartItem } from '@/pages/DetailPage';
import { makeRestaurant } from '@/test/fixtures/restaurant';
import OrderSummary from './OrderSummary';

const cartItems: CartItem[] = [
    { _id: 'm1', name: 'Chicken Rice', price: 450, quantity: 2 },
    { _id: 'm2', name: 'Laksa', price: 600, quantity: 1 },
];

const setup = (items: CartItem[] = cartItems) => {
    const restaurant = makeRestaurant({ deliveryPrice: 300 });
    const totals = getCartTotals(items, restaurant.deliveryPrice, 9);
    const removeFromCart = vi.fn();
    const { container } = render(
        <OrderSummary
            restaurant={restaurant}
            cartItems={items}
            removeFromCart={removeFromCart}
            getgst={() => totals.gst}
            gettotalwithgst={() => totals.totalWithGst}
            gettotalwithoutdelivery={() => totals.subtotal}
        />,
    );
    return { container, removeFromCart };
};

describe('OrderSummary', () => {
    it('lists each cart line with quantity and line total', () => {
        setup();
        expect(screen.getByText('Chicken Rice')).toBeInTheDocument();
        expect(screen.getByText('S$9.00')).toBeInTheDocument();
        expect(screen.getByText('Laksa')).toBeInTheDocument();
        expect(screen.getByText('S$6.00')).toBeInTheDocument();
    });

    it('shows subtotal, delivery fee, GST at the configured rate and total incl. GST', () => {
        setup();
        expect(screen.getByText('S$ 15.00')).toBeInTheDocument(); // sub-charge
        expect(screen.getByText('S$ 3.00')).toBeInTheDocument(); // delivery
        expect(screen.getByText('GST (9% exclusive)')).toBeInTheDocument();
        expect(screen.getByText('S$ 1.62')).toBeInTheDocument(); // 9% of 18.00
        expect(screen.getByText('S$ 19.62')).toBeInTheDocument(); // total
    });

    it('removes a line when its trash icon is clicked', async () => {
        const { container, removeFromCart } = setup();
        // Trash is an icon without an accessible role (a11y gap, tracked for Phase 5)
        const trashIcons = container.querySelectorAll('svg.lucide-trash');
        expect(trashIcons).toHaveLength(2);
        await userEvent.click(trashIcons[1]);
        expect(removeFromCart).toHaveBeenCalledWith(cartItems[1]);
    });
});
