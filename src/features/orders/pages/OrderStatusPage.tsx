import { useGetMyOrders } from '../api/useOrdersApi';
import LoadingSkeleton from '@/shared/components/LoadingSkeleton';
import OrderStatusDetails from '../components/OrderStatusDetails';
import OrderStatusHeader from '../components/OrderStatusHeader';
import { Button } from '@/shared/ui/button';
import { Separator } from '@/shared/ui/separator';
import { MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const OrderStatusPage = () => {
    const navigate = useNavigate();
    const { orders, isLoading, isError } = useGetMyOrders();

    if (isLoading) return <LoadingSkeleton />;

    if (isError)
        return (
            <p className="text-center text-destructive py-10">
                Failed to load orders. Please try again.
            </p>
        );

    if (!orders || orders.length === 0)
        return <p className="text-center text-muted-foreground py-10">No orders found.</p>;

    return (
        <div className="flex flex-col items-center justify-center space-y-5 px-4 md:px-10">
            {orders.map((order) => (
                <div
                    key={order._id}
                    className="w-full lg:w-1/2 space-y-3 bg-background border p-5 rounded-lg"
                >
                    <OrderStatusHeader order={order} />
                    <Separator />
                    <OrderStatusDetails order={order} />
                    {order.status !== 'delivered' && (
                        <Button
                            className="w-full bg-primary hover:bg-primary-hover gap-2 mt-2"
                            onClick={() => navigate(`/order/${order._id}/track`)}
                        >
                            <MapPin size={16} />
                            Track Order
                        </Button>
                    )}
                    {order.status === 'delivered' && (
                        <Button
                            variant="outline"
                            className="w-full gap-2 mt-2 text-primary border-primary hover:bg-primary-soft"
                            onClick={() => navigate(`/order/${order._id}/track`)}
                        >
                            <MapPin size={16} />
                            View Delivery Details
                        </Button>
                    )}
                </div>
            ))}
        </div>
    );
};

export default OrderStatusPage;
