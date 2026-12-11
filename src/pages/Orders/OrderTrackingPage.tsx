import { useParams, useNavigate } from 'react-router-dom';
import { useGetMyOrders } from '@/api/OrderApi';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import OrderTrackingMap from '@/components/OrderTracking/OrderTrackingMap';
import { ORDER_STATUS } from '@/config/order_status_config';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { CalendarDays, CircleArrowLeft, MapPin, Package, Truck } from 'lucide-react';
import { Order } from '@/types';

const STATUS_COLORS: Record<string, string> = {
    delivered: 'bg-green-100 text-green-700',
    outForDelivery: 'bg-blue-100 text-blue-700',
    inProgress: 'bg-orange-100 text-orange-700',
    paid: 'bg-yellow-100 text-yellow-700',
    placed: 'bg-gray-100 text-gray-600',
};

function formatDate(date: Date) {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function getExpectedDelivery(order: Order) {
    const d = new Date(order.createdAt);
    d.setMinutes(d.getMinutes() + (order.restaurant?.estimatedDeliveryTime ?? 0));
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const OrderTrackingPage = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const { orders, isLoading, isError } = useGetMyOrders();

    if (isLoading) return <LoadingSkeleton />;

    if (isError)
        return (
            <p className="text-center text-red-500 py-10">
                Failed to load order. Please try again.
            </p>
        );

    const order = orders?.find((o) => o._id === orderId);

    if (!order)
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
                <p className="text-gray-500">Order not found.</p>
                <Button onClick={() => navigate('/order_status')}>Back to Orders</Button>
            </div>
        );

    const statusInfo = ORDER_STATUS.find((s) => s.value === order.status) ?? ORDER_STATUS[0];
    const restaurantAddress = order.restaurant?.address;

    const restaurantCoords: [number, number] | null =
        restaurantAddress?.lat && restaurantAddress?.lon
            ? [restaurantAddress.lon, restaurantAddress.lat]
            : null;

    const deliveryCoords: [number, number] | null =
        order.deliveryDetails?.lng && order.deliveryDetails?.lat
            ? [order.deliveryDetails.lng, order.deliveryDetails.lat]
            : null;

    const getGst = () => {
        const total = (order.totalAmount ?? 0) / 100;
        const gst = order.gst ?? 0;
        return gst > 0 ? ((total * gst) / (100 + gst)).toFixed(2) : '0.00';
    };

    const deliveryAddress = [
        order.deliveryDetails?.buildingName,
        order.deliveryDetails?.floor,
        order.deliveryDetails?.unitNumber,
    ]
        .filter(Boolean)
        .join(', ');

    return (
        <div className="container mx-auto px-4 py-4 max-w-6xl">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 mb-4 text-sm">
                <Button
                    variant="link"
                    className="text-green-500 gap-1 p-0 h-auto"
                    onClick={() => navigate('/order_status')}
                >
                    <CircleArrowLeft size={16} />
                    Orders
                </Button>
                <span className="text-gray-300">/</span>
                <span className="text-gray-500 font-medium">Track Order</span>
            </div>

            {/* Status card */}
            <div className="bg-white rounded-lg border p-4 mb-4 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <CalendarDays size={15} />
                        <span>{formatDate(new Date(order.createdAt))}</span>
                    </div>
                    <span
                        className={`text-xs font-semibold px-3 py-1 rounded-full ${STATUS_COLORS[order.status] ?? STATUS_COLORS.placed}`}
                    >
                        {statusInfo.label}
                    </span>
                </div>
                <div className="flex justify-between text-sm flex-wrap gap-1">
                    <span className="font-semibold">{order.restaurant?.restaurantName}</span>
                    <span className="text-gray-500">
                        Expected by <strong>{getExpectedDelivery(order)}</strong>
                    </span>
                </div>
                <Progress value={statusInfo.progressValue} className="animate-pulse" />
                <div className="flex justify-between text-xs text-gray-400">
                    {ORDER_STATUS.map((s) => (
                        <span
                            key={s.value}
                            className={
                                order.status === s.value ? 'text-green-600 font-semibold' : ''
                            }
                        >
                            {s.label.split(' ')[0]}
                        </span>
                    ))}
                </div>
            </div>

            {/* Main content — map left, details right */}
            <div className="grid lg:grid-cols-[3fr_2fr] gap-4">
                {/* Map */}
                <div className="h-[400px] lg:h-[520px] rounded-lg overflow-hidden border bg-gray-100">
                    {restaurantCoords ? (
                        <OrderTrackingMap
                            restaurantCoords={restaurantCoords}
                            deliveryCoords={deliveryCoords}
                            restaurantName={order.restaurant?.restaurantName ?? ''}
                        />
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                            Map location not available
                        </div>
                    )}
                </div>

                {/* Details panel */}
                <div className="flex flex-col gap-4">
                    {/* Delivery addresses */}
                    <div className="bg-white rounded-lg border p-4 space-y-3">
                        <h3 className="font-semibold text-sm flex items-center gap-2">
                            <Truck size={16} className="text-green-600" />
                            Delivery Route
                        </h3>
                        <div className="space-y-2">
                            <div className="flex items-start gap-3">
                                <MapPin size={16} className="text-green-500 mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wide">
                                        From
                                    </p>
                                    <p className="text-sm font-medium">
                                        {order.restaurant?.restaurantName}
                                    </p>
                                    {restaurantAddress?.display_name && (
                                        <p className="text-xs text-gray-500 leading-tight">
                                            {restaurantAddress.display_name}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="ml-2 w-0.5 h-5 bg-dashed bg-gray-200 border-l-2 border-dashed border-gray-200" />
                            <div className="flex items-start gap-3">
                                <MapPin size={16} className="text-red-500 mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wide">
                                        To
                                    </p>
                                    <p className="text-sm font-medium">
                                        {order.deliveryDetails?.fullName}
                                    </p>
                                    {deliveryAddress && (
                                        <p className="text-xs text-gray-500">{deliveryAddress}</p>
                                    )}
                                    {order.deliveryDetails?.deliveryInstruction && (
                                        <p className="text-xs italic text-gray-400 mt-1 border rounded px-2 py-0.5">
                                            "{order.deliveryDetails.deliveryInstruction}"
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Order items + cost */}
                    <div className="bg-white rounded-lg border p-4 space-y-3">
                        <h3 className="font-semibold text-sm flex items-center gap-2">
                            <Package size={16} className="text-green-600" />
                            Order Summary
                        </h3>
                        <ul className="space-y-1.5">
                            {(order.cartItems ?? []).map((item) => (
                                <li key={item.menuItemId} className="flex justify-between text-sm">
                                    <span className="text-gray-700">
                                        <span className="font-medium">{item.quantity}×</span>{' '}
                                        {item.name}
                                    </span>
                                    <span className="font-medium shrink-0 ml-2">
                                        S$ {(((item.price ?? 0) * item.quantity) / 100).toFixed(2)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                        <Separator />
                        <div className="space-y-1 text-sm">
                            <div className="flex justify-between text-gray-500">
                                <span>Delivery fee</span>
                                <span>
                                    S${' '}
                                    {order.deliveryfee
                                        ? (order.deliveryfee / 100).toFixed(2)
                                        : '0.00'}
                                </span>
                            </div>
                            <div className="flex justify-between text-gray-500">
                                <span>GST ({order.gst ?? 0}%)</span>
                                <span>S$ {getGst()}</span>
                            </div>
                            <div className="flex justify-between font-bold pt-2 border-t mt-2">
                                <span>Total</span>
                                <span>S$ {(order.totalAmount / 100).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderTrackingPage;
