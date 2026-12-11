// Public API of the manage-restaurant feature (the restaurant owner's page).
// Depends on restaurants (cuisines, cache invalidation) and orders (status steps).
import { lazy } from 'react';

// Pages are lazy so importing this index never pulls page code (or Mapbox) into the caller's chunk.
export const ManageRestaurantPage = lazy(() =>
    import('./pages/ManageRestaurantPage').then((m) => ({ default: m.ManageRestaurantPage })),
);
export { myRestaurantKeys } from './api/queryKeys';
