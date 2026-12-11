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

/** Badge colours per status (design tokens, so both themes work). */
export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
    delivered: 'bg-success text-success-foreground',
    outForDelivery: 'bg-primary-soft text-primary-soft-foreground',
    inProgress: 'bg-warning text-warning-foreground',
    paid: 'bg-warning/20 text-foreground',
    placed: 'bg-muted text-muted-foreground',
};
