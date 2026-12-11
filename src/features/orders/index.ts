// Public API of the orders feature (customer order status, history and tracking).
import { lazy } from 'react';

// Pages are lazy so importing this index never pulls page code (or Mapbox) into the caller's chunk.
export const OrderStatusPage = lazy(() => import('./pages/OrderStatusPage'));
export const OrderTrackingPage = lazy(() => import('./pages/OrderTrackingPage'));
export { useGetMyOrders } from './api/useOrdersApi';
export { orderKeys } from './api/queryKeys';
export { ORDER_STATUS, ORDER_STATUS_COLORS, getOrderStatusInfo } from './lib/orderStatus';
export { getOrderAmounts } from './lib/orderAmounts';
export type { Order, OrderStatus } from './types';
