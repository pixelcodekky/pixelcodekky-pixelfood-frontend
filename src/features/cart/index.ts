// Public API of the cart feature. Other features import only from here.
export { cartReducer, selectCartItemCount, selectCartRestaurantId } from './cartSlice';
export { useCart } from './hooks/useCart';
// Money formatting lives in shared; re-exported so existing imports keep working
export { formatSGD } from '@/shared/lib/money';
export { default as CartPanel } from './components/CartPanel';
export { default as MobileCartBar } from './components/MobileCartBar';
export { default as ReplaceCartDialog } from './components/ReplaceCartDialog';
export type { CartItem, CartMenuItem, CartRestaurant, CartState, CartTotals } from './types';
