import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/shared/api';
import { env } from '@/shared/config/env';
import { useAppSelector } from '@/app/hooks';
import type { Restaurant, RestaurantSearchResponse, SearchState } from '../types';

import { restaurantKeys } from './queryKeys';

/** Restaurants near the delivery location, filtered by the search state. */
export const useSearchRestaurants = (searchState: SearchState) => {
    const profile = useAppSelector((x) => x.profile);
    const coords = { lat: profile.lat, lng: profile.lng };

    const { data: results, isLoading } = useQuery({
        queryKey: restaurantKeys.search(searchState, coords),
        queryFn: ({ signal }) =>
            apiRequest<RestaurantSearchResponse>(
                `/api/restaurant/search/${encodeURIComponent(env.searchCity)}`,
                {
                    signal,
                    timeoutMs: 7000,
                    query: {
                        searchQuery: searchState.searchQuery,
                        page: searchState.page,
                        selectedCuisines: searchState.selectedCuisines.join(','),
                        sortOption: searchState.sortOption,
                        latitude: coords.lat,
                        longitude: coords.lng,
                    },
                },
            ),
        enabled: !!profile.lat && !!profile.lng,
    });

    return { results, isLoading };
};

export const useGetRestaurant = (restaurantId?: string) => {
    const profile = useAppSelector((x) => x.profile);
    const coords = { lat: profile.lat, lng: profile.lng };

    const { data: restaurant, isLoading } = useQuery({
        queryKey: restaurantKeys.detail(restaurantId ?? '', coords),
        queryFn: ({ signal }) =>
            apiRequest<Restaurant>(`/api/restaurant/${restaurantId}`, {
                signal,
                query: { latitude: coords.lat, longitude: coords.lng },
            }),
        enabled: !!restaurantId,
    });

    return { restaurant, isLoading };
};
