/** Query keys for the signed-in owner's restaurant and its incoming orders. */
export const myRestaurantKeys = {
    all: ['myRestaurant'] as const,
    detail: () => [...myRestaurantKeys.all, 'detail'] as const,
    orders: () => [...myRestaurantKeys.all, 'orders'] as const,
};
