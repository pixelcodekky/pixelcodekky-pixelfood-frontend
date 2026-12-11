import { Order, OrderStatus } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ORDER_STATUS } from '@/features/orders';
import { useUpdateOrderStatus } from '../api/useMyRestaurantApi';
import { useEffect, useState } from 'react';

type Props = {
    order: Order;
};

const OrderItemCard = ({ order }: Props) => {
    const { updateRestaurantStatus, isLoading } = useUpdateOrderStatus();

    const [status, setStatus] = useState<OrderStatus>(order.status);

    useEffect(() => {
        setStatus(order.status);
    }, [order.status]);

    const handleStatusChange = async (newStatus: OrderStatus) => {
        try {
            await updateRestaurantStatus({ orderId: order._id as string, status: newStatus });
            setStatus(newStatus);
        } catch {
            // The mutation already shows an error toast; keep the previous status.
        }
    };

    const getTime = () => {
        const orderDateTime = new Date(order.createdAt);
        const hours = orderDateTime.getHours();
        const minutes = orderDateTime.getMinutes();

        const paddedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
        return `${hours}:${paddedMinutes}`;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="grid md:grid-cols-4 gap-4 justify-between mb-3">
                    <div>
                        Customer Name:
                        <span className="ml-2 font-normal">{order.deliveryDetails.name}</span>
                    </div>
                    <div>
                        Delivery Address:
                        <span className="ml-2 font-normal">{order.deliveryDetails.fullName}</span>
                    </div>
                    <div>
                        Time:
                        <span className="ml-2 font-normal">{getTime()}</span>
                    </div>
                    <div>
                        Total:
                        <span className="ml-2 font-normal">
                            S${(order.totalAmount / 100).toFixed(2)}
                        </span>
                    </div>
                </CardTitle>
                <Separator />
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    {order.cartItems.map((cartItem) => (
                        <span key={cartItem.menuItemId}>
                            <Badge variant="outline" className="mr-2">
                                {cartItem.quantity}
                            </Badge>
                            {cartItem.name}
                        </span>
                    ))}
                </div>
                <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="status">What is the Order Status?</Label>
                    <Select
                        value={status}
                        disabled={isLoading}
                        onValueChange={(value) => handleStatusChange(value as OrderStatus)}
                    >
                        <SelectTrigger id="status">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent position="popper">
                            {ORDER_STATUS.map((ostatus) => (
                                <SelectItem key={ostatus.value} value={ostatus.value}>
                                    {ostatus.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
        </Card>
    );
};

export default OrderItemCard;
