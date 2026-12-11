// Public API of the cart feature. Other features import only from here.
export { cartReducer, selectCartItemCount, selectCartRestaurantId } from './cartSlice';
export { useCart } from './hooks/useCart';
export { formatSGD } from './lib/money';
export { default as CartPanel } from './components/CartPanel';
export { default as MobileCartBar } from './components/MobileCartBar';
export { default as ReplaceCartDialog } from './components/ReplaceCartDialog';
export type { CartItem, CartState, CartTotals } from './types';
