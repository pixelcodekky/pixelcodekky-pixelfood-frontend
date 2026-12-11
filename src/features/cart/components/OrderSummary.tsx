import { Trash } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { CartRestaurant } from '../types';
import { useCart } from '../hooks/useCart';
import { formatSGD } from '@/shared/lib/money';

type Props = {
    restaurant: CartRestaurant;
};

const OrderSummary = ({ restaurant }: Props) => {
    const cart = useCart();
    const totals = cart.totals(restaurant.deliveryPrice);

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
                            >
                                <Trash className="cursor-pointer" color="red" size={20} />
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
