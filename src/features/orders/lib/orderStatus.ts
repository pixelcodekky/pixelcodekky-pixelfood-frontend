import type { OrderStatus } from '../types';

export type OrderStatusInfo = {
    label: string;
    value: OrderStatus;
    progressValue: number;
};

export const ORDER_STATUS: OrderStatusInfo[] = [
    { label: 'Placed', value: 'placed', progressValue: 0 },
    { label: 'Awaiting Restaurant Confirmation', value: 'paid', progressValue: 25 },
    { label: 'In Progress', value: 'inProgress', progressValue: 50 },
    { label: 'Out for Delivery', value: 'outForDelivery', progressValue: 75 },
    { label: 'Delivered', value: 'delivered', progressValue: 100 },
];

/** Status info for an order; unknown statuses fall back to the first step ("Placed"). */
export const getOrderStatusInfo = (status: OrderStatus): OrderStatusInfo =>
    ORDER_STATUS.find((s) => s.value === status) ?? ORDER_STATUS[0];

/** Tailwind badge colours per status. */
export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
    delivered: 'bg-green-100 text-green-700',
    outForDelivery: 'bg-blue-100 text-blue-700',
    inProgress: 'bg-orange-100 text-orange-700',
    paid: 'bg-yellow-100 text-yellow-700',
    placed: 'bg-gray-100 text-gray-600',
};
