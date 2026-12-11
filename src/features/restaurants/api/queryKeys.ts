import type { SearchState } from '../types';

export type Coords = { lat: number; lng: number };

/**
 * Query keys for restaurant data. Every input a request depends on is part of its key.
 * Invalidate everything with `restaurantKeys.all`, or a group with e.g. `restaurantKeys.details()`.
 */
export const restaurantKeys = {
    all: ['restaurants'] as const,
    searches: () => [...restaurantKeys.all, 'search'] as const,
    search: (searchState: SearchState, coords: Coords) =>
        [...restaurantKeys.searches(), searchState, coords] as const,
    details: () => [...restaurantKeys.all, 'detail'] as const,
    detail: (id: string, coords: Coords) => [...restaurantKeys.details(), id, coords] as const,
};
