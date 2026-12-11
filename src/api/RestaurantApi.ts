import { useQuery } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { apiRequest } from '@/shared/api';
import { useAppSelector } from '@/statemgmt/hooks';
import { setRestaurant } from '@/statemgmt/restaurant/RestaurantReducer';
import { Restaurant, RestaurantSearchResponse, SearchState } from '@/types';

type Coords = { lat: number; lng: number };

export const restaurantKeys = {
    all: ['restaurants'] as const,
    search: (searchState: SearchState, coords: Coords) =>
        [...restaurantKeys.all, 'search', searchState, coords] as const,
    detail: (id: string, coords: Coords) => [...restaurantKeys.all, 'detail', id, coords] as const,
};

export const useSearchRestaurants = (searchState: SearchState) => {
    const profile = useAppSelector((x) => x.profile);
    const dispatch = useDispatch();
    const coords = { lat: profile.lat, lng: profile.lng };

    const { data: results, isLoading } = useQuery({
        queryKey: restaurantKeys.search(searchState, coords),
        queryFn: async ({ signal }) => {
            // Legacy behaviour kept until the Phase 3c restaurants refactor:
            // artificial delay + copying results into Redux.
            await new Promise((d) => setTimeout(d, 500));
            const data = await apiRequest<RestaurantSearchResponse>(
                '/api/restaurant/search/Singapore',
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
            );
            dispatch(setRestaurant(data));
            return data;
        },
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
