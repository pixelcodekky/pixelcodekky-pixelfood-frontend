import { waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import type { RestaurantSearchResponse, SearchState } from '../types';

import { makeRestaurant } from '@/test/fixtures/restaurant';
import { server } from '@/test/msw/server';
import { renderHookWithProviders } from '@/test/utils';
import { useGetRestaurant, useSearchRestaurants } from './useRestaurantApi';

const API = 'http://api.test';
const profile = {
    value: 'Marina Bay',
    key: 'k1',
    full_value: 'Marina Bay, Singapore',
    lat: 1.2834,
    lng: 103.8607,
};
const searchState: SearchState = {
    searchQuery: 'laksa',
    page: 2,
    selectedCuisines: ['Chinese', 'Malay'],
    sortOption: 'deliveryPrice',
};
const response: RestaurantSearchResponse = {
    data: [makeRestaurant({ _id: 'r1' })],
    pagination: { total: 1, page: 2, pages: 2 },
};

describe('useSearchRestaurants', () => {
    it('searches the configured city with the filters and delivery location', async () => {
        let url: URL | undefined;
        server.use(
            http.get(`${API}/api/restaurant/search/:city`, ({ request }) => {
                url = new URL(request.url);
                return HttpResponse.json(response);
            }),
        );

        const { result } = renderHookWithProviders(() => useSearchRestaurants(searchState), {
            preloadedState: { profile },
        });

        await waitFor(() => expect(result.current.results).toEqual(response));
        expect(url?.pathname).toBe('/api/restaurant/search/Singapore');
        expect(Object.fromEntries(url!.searchParams)).toEqual({
            searchQuery: 'laksa',
            page: '2',
            selectedCuisines: 'Chinese,Malay',
            sortOption: 'deliveryPrice',
            latitude: '1.2834',
            longitude: '103.8607',
        });
    });

    it('resolves without an artificial delay', async () => {
        server.use(
            http.get(`${API}/api/restaurant/search/:city`, () => HttpResponse.json(response)),
        );
        const started = performance.now();
        const { result } = renderHookWithProviders(() => useSearchRestaurants(searchState), {
            preloadedState: { profile },
        });
        await waitFor(() => expect(result.current.results).toBeDefined());
        expect(performance.now() - started).toBeLessThan(400);
    });

    it('keeps results in the query cache only, not in Redux', async () => {
        server.use(
            http.get(`${API}/api/restaurant/search/:city`, () => HttpResponse.json(response)),
        );
        const { result, store } = renderHookWithProviders(() => useSearchRestaurants(searchState), {
            preloadedState: { profile },
        });
        await waitFor(() => expect(result.current.results).toBeDefined());
        expect(store.getState()).not.toHaveProperty('restaurants');
    });

    it('does not search until a delivery location is set', () => {
        const { result } = renderHookWithProviders(() => useSearchRestaurants(searchState));
        // No MSW handler: an attempted request would fail the test (onUnhandledRequest: 'error')
        expect(result.current.isLoading).toBe(false);
        expect(result.current.results).toBeUndefined();
    });
});

describe('useGetRestaurant', () => {
    it('loads one restaurant for the delivery location', async () => {
        server.use(
            http.get(`${API}/api/restaurant/r1`, () =>
                HttpResponse.json(makeRestaurant({ _id: 'r1', restaurantName: 'Hawker 1' })),
            ),
        );
        const { result } = renderHookWithProviders(() => useGetRestaurant('r1'), {
            preloadedState: { profile },
        });
        await waitFor(() => expect(result.current.restaurant?.restaurantName).toBe('Hawker 1'));
    });
});
