import { ShoppingBasket, Trash } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Separator } from '@/shared/ui/separator';
import type { CartRestaurant } from '../types';
import { useCart } from '../hooks/useCart';
import { formatSGD } from '@/shared/lib/money';

type Props = {
    restaurant: CartRestaurant;
};

const OrderSummary = ({ restaurant }: Props) => {
    const cart = useCart();
    const totals = cart.totals(restaurant.deliveryPrice);

    if (cart.items.length === 0) {
        return (
            <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
                <ShoppingBasket className="size-10 text-muted-foreground" aria-hidden />
                <p className="text-lg font-semibold">Your cart is empty</p>
                <p className="text-sm text-muted-foreground">
                    Add dishes from the menu to start an order.
                </p>
            </CardContent>
        );
    }

    return (
        <>
            <CardHeader>
                <CardTitle className="text-2xl font-bold tracking-tight flex justify-between">
                    <span>Total</span>
                    <span>{formatSGD(totals.grandTotalCents)}</span>
                </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
                {cart.items.map((item) => (
                    <div key={item._id} className="flex justify-between">
                        <span>
                            <Badge variant="outline" className="mr-2">
                                {item.quantity}
                            </Badge>
                            {item.name}
                        </span>
                        <span className="flex items-center gap-1">
                            {formatSGD(item.price * item.quantity)}
                            <button
                                type="button"
                                aria-label={`Remove ${item.name}`}
                                onClick={() => cart.remove(item._id)}
                                className="rounded-md p-1 text-destructive hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <Trash className="size-4" aria-hidden />
                            </button>
                        </span>
                    </div>
                ))}
                <Separator />
                <div className="flex justify-between text-sm font-medium">
                    <span>Sub-charge</span>
                    <span>{formatSGD(totals.subtotalCents)}</span>
                </div>
                <div className="flex justify-between text-sm font-medium">
                    <span>Delivery fee</span>
                    <span>{formatSGD(totals.deliveryCents)}</span>
                </div>
                <div className="flex justify-between text-sm font-medium">
                    <span>Platform fee</span>
                    <span>{formatSGD(0)}</span>
                </div>
                <div className="flex justify-between text-sm font-medium">
                    <span>GST ({cart.gstPercent}% exclusive)</span>
                    <span>{formatSGD(totals.gstCents)}</span>
                </div>
            </CardContent>
        </>
    );
};

export default OrderSummary;
