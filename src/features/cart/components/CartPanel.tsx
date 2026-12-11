import { Card, CardFooter } from '@/components/ui/card';
import type { CheckoutAddressFormData } from '@/common/FormSchemas';
import type { Restaurant } from '@/types';
import { useCart } from '../hooks/useCart';
import CheckoutButton from './CheckoutButton';
import OrderSummary from './OrderSummary';

export type CartPanelProps = {
    restaurant: Restaurant;
    onCheckout: (formData: CheckoutAddressFormData) => void;
    isCheckoutLoading: boolean;
    className?: string;
};

/** Order summary + checkout button for the current cart. */
const CartPanel = ({ restaurant, onCheckout, isCheckoutLoading, className }: CartPanelProps) => {
    const cart = useCart();

    return (
        <Card className={className}>
            <OrderSummary restaurant={restaurant} />
            <CardFooter>
                <CheckoutButton
                    isLoading={isCheckoutLoading}
                    disabled={cart.items.length === 0}
                    onCheckout={onCheckout}
                />
            </CardFooter>
        </Card>
    );
};

export default CartPanel;
