// Public API of the checkout feature (delivery details → Stripe-hosted payment).
// Depends on cart (items), address (saved addresses) and location; nothing depends back on it
// except pages that compose it (restaurant detail).
export { default as CheckoutButton } from './components/CheckoutButton';
export { useStartCheckout } from './hooks/useStartCheckout';
export type { CheckoutRestaurant } from './types';
