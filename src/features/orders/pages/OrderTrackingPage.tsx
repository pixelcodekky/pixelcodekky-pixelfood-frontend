import { useParams, useNavigate } from 'react-router-dom';
import { useGetMyOrders } from '../api/useOrdersApi';
import LoadingSkeleton from '@/shared/components/LoadingSkeleton';
import OrderTrackingMap from '../components/OrderTrackingMap';
import { getExpectedDeliveryTime, getOrderAmounts } from '../lib/orderAmounts';
import { ORDER_STATUS, ORDER_STATUS_COLORS, getOrderStatusInfo } from '../lib/orderStatus';
import { formatSGD } from '@/shared/lib/money';
import { Progress } from '@/shared/ui/progress';
import { Button } from '@/shared/ui/button';
import { Separator } from '@/shared/ui/separator';
import { CalendarDays, CircleArrowLeft, MapPin, Package, Truck } from 'lucide-react';

function formatDate(date: Date) {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const OrderTrackingPage = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const { orders, isLoading, isError } = useGetMyOrders();

    if (isLoading) return <LoadingSkeleton />;

    if (isError)
        return (
            <p className="text-center text-destructive py-10">
                Failed to load order. Please try again.
            </p>
        );

    const order = orders?.find((o) => o._id === orderId);

    if (!order)
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
                <p className="text-muted-foreground">Order not found.</p>
                <Button onClick={() => navigate('/order_status')}>Back to Orders</Button>
            </div>
        );

    const statusInfo = getOrderStatusInfo(order.status);
    const amounts = getOrderAmounts(order);
    const restaurantAddress = order.restaurant?.address;

    const restaurantCoords: [number, number] | null =
        restaurantAddress?.lat && restaurantAddress?.lon
            ? [restaurantAddress.lon, restaurantAddress.lat]
            : null;

    const deliveryCoords: [number, number] | null =
        order.deliveryDetails?.lng && order.deliveryDetails?.lat
            ? [order.deliveryDetails.lng, order.deliveryDetails.lat]
            : null;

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
                    className="text-primary gap-1 p-0 h-auto"
                    onClick={() => navigate('/order_status')}
                >
                    <CircleArrowLeft size={16} />
                    Orders
                </Button>
                <span className="text-muted-foreground">/</span>
                <span className="text-muted-foreground font-medium">Track Order</span>
            </div>

            {/* Status card */}
            <div className="bg-background rounded-lg border p-4 mb-4 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CalendarDays size={15} />
                        <span>{formatDate(new Date(order.createdAt))}</span>
                    </div>
                    <span
                        className={`text-xs font-semibold px-3 py-1 rounded-full ${ORDER_STATUS_COLORS[order.status] ?? ORDER_STATUS_COLORS.placed}`}
                    >
                        {statusInfo.label}
                    </span>
                </div>
                <div className="flex justify-between text-sm flex-wrap gap-1">
                    <span className="font-semibold">{order.restaurant?.restaurantName}</span>
                    <span className="text-muted-foreground">
                        Expected by <strong>{getExpectedDeliveryTime(order)}</strong>
                    </span>
                </div>
                <Progress value={statusInfo.progressValue} className="animate-pulse" />
                <div className="flex justify-between text-xs text-muted-foreground">
                    {ORDER_STATUS.map((s) => (
                        <span
                            key={s.value}
                            className={order.status === s.value ? 'text-primary font-semibold' : ''}
                        >
                            {s.label.split(' ')[0]}
                        </span>
                    ))}
                </div>
            </div>

            {/* Main content — map left, details right */}
            <div className="grid lg:grid-cols-[3fr_2fr] gap-4">
                {/* Map */}
                <div className="h-[400px] lg:h-[520px] rounded-lg overflow-hidden border bg-muted">
                    {restaurantCoords ? (
                        <OrderTrackingMap
                            restaurantCoords={restaurantCoords}
                            deliveryCoords={deliveryCoords}
                            restaurantName={order.restaurant?.restaurantName ?? ''}
                        />
                    ) : (
                        <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                            Map location not available
                        </div>
                    )}
                </div>

                {/* Details panel */}
                <div className="flex flex-col gap-4">
                    {/* Delivery addresses */}
                    <div className="bg-background rounded-lg border p-4 space-y-3">
                        <h3 className="font-semibold text-sm flex items-center gap-2">
                            <Truck size={16} className="text-primary" />
                            Delivery Route
                        </h3>
                        <div className="space-y-2">
                            <div className="flex items-start gap-3">
                                <MapPin size={16} className="text-primary mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-xs text-muted-foreground uppercase tracking-wide">
                                        From
                                    </p>
                                    <p className="text-sm font-medium">
                                        {order.restaurant?.restaurantName}
                                    </p>
                                    {restaurantAddress?.display_name && (
                                        <p className="text-xs text-muted-foreground leading-tight">
                                            {restaurantAddress.display_name}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="ml-2 w-0.5 h-5 bg-dashed bg-muted border-l-2 border-dashed border-border" />
                            <div className="flex items-start gap-3">
                                <MapPin size={16} className="text-destructive mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-xs text-muted-foreground uppercase tracking-wide">
                                        To
                                    </p>
                                    <p className="text-sm font-medium">
                                        {order.deliveryDetails?.fullName}
                                    </p>
                                    {deliveryAddress && (
                                        <p className="text-xs text-muted-foreground">
                                            {deliveryAddress}
                                        </p>
                                    )}
                                    {order.deliveryDetails?.deliveryInstruction && (
                                        <p className="text-xs italic text-muted-foreground mt-1 border rounded px-2 py-0.5">
                                            "{order.deliveryDetails.deliveryInstruction}"
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Order items + cost */}
                    <div className="bg-background rounded-lg border p-4 space-y-3">
                        <h3 className="font-semibold text-sm flex items-center gap-2">
                            <Package size={16} className="text-primary" />
                            Order Summary
                        </h3>
                        <ul className="space-y-1.5">
                            {(order.cartItems ?? []).map((item) => (
                                <li key={item.menuItemId} className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        <span className="font-medium">{item.quantity}×</span>{' '}
                                        {item.name}
                                    </span>
                                    <span className="font-medium shrink-0 ml-2">
                                        {formatSGD((item.price ?? 0) * item.quantity)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                        <Separator />
                        <div className="space-y-1 text-sm">
                            <div className="flex justify-between text-muted-foreground">
                                <span>Delivery fee</span>
                                <span>{formatSGD(amounts.deliveryCents)}</span>
                            </div>
                            <div className="flex justify-between text-muted-foreground">
                                <span>GST ({order.gst ?? 0}% incl.)</span>
                                <span>{formatSGD(amounts.gstCents)}</span>
                            </div>
                            <div className="flex justify-between font-bold pt-2 border-t mt-2">
                                <span>Total</span>
                                <span>{formatSGD(amounts.totalCents)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderTrackingPage;
