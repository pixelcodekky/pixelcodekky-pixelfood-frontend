// Public API of the restaurants feature. Other features import only from here.
import { lazy } from 'react';

// Pages are lazy so importing this index never pulls page code (or Mapbox) into the caller's chunk.
export const RestaurantDetailPage = lazy(() => import('./pages/RestaurantDetailPage'));
export const SearchPage = lazy(() =>
    import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })),
);
export const MapPage = lazy(() => import('./pages/MapPage').then((m) => ({ default: m.MapPage })));
export { useGetRestaurant, useSearchRestaurants } from './api/useRestaurantApi';
export { restaurantKeys } from './api/queryKeys';
export { cuisineList } from './lib/cuisines';
export {
    SearchPageSelector,
    dataPage,
    dataResetSearch,
    dataSearchQuery,
    dataSelectedCuisines,
    dataSortOption,
} from './searchSlice';
export type { MenuItem, Restaurant, RestaurantSearchResponse, SearchState } from './types';
