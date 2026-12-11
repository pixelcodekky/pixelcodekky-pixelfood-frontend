import { useGetMyOrders } from '@/api/OrderApi';
import LoadingSkeleton from '@/components/common/LoadingSkeleton';
import OrderStatusDetails from '@/components/orders/OrderStatusDetails';
import OrderStatusHeader from '@/components/orders/OrderStatusHeader';
import { Separator } from '@/components/ui/separator';

const OrderPage = () => {
    const { orders, isLoading, isError } = useGetMyOrders();

    if (isLoading) {
        return <LoadingSkeleton />;
    }

    if (isError) {
        return (
            <p className="text-center text-red-500 py-10">
                Failed to load orders. Please try again.
            </p>
        );
    }

    if (!orders || orders.length === 0) {
        return <p className="text-center text-gray-500 py-10">No orders found.</p>;
    }

    return (
        <div className="flex flex-col items-center justify-center space-y-5 px-10">
            {orders.map((order) => (
                <div
                    key={order._id}
                    className="w-full lg:w-1/2 space-y-3 bg-white border p-5 rounded-lg"
                >
                    <OrderStatusHeader order={order} />
                    <Separator />
                    <div>
                        <OrderStatusDetails order={order} />
                    </div>
                </div>
            ))}
        </div>
    );
};

export default OrderPage;
