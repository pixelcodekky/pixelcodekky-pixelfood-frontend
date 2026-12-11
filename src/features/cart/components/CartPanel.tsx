import type { ReactNode } from 'react';
import { Card, CardFooter } from '@/components/ui/card';
import type { CartRestaurant } from '../types';
import OrderSummary from './OrderSummary';

export type CartPanelProps = {
    restaurant: CartRestaurant;
    /**
     * The checkout control shown under the summary (e.g. checkout's `<CheckoutButton />`).
     * A slot keeps the cart independent of the checkout feature.
     */
    checkout?: ReactNode;
    className?: string;
};

/** Order summary of the current cart with a checkout slot. */
const CartPanel = ({ restaurant, checkout, className }: CartPanelProps) => (
    <Card className={className}>
        <OrderSummary restaurant={restaurant} />
        {checkout && <CardFooter>{checkout}</CardFooter>}
    </Card>
);

export default CartPanel;
