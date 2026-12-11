import { describe, expect, it } from 'vitest';
import type { RestaurantSearchResponse } from '@/features/restaurants';
import type { SearchResultType } from '../types';

import { makeRestaurant } from '@/test/fixtures/restaurant';
import { calculateDistanceHelper, haversineDistance } from './geo';

// [lon, lat]
const MARINA_BAY_SANDS: [number, number] = [103.8607, 1.2834];
const CHANGI_AIRPORT: [number, number] = [103.9915, 1.3644];

describe('haversineDistance', () => {
    it('is 0 for the same point', () => {
        expect(haversineDistance(MARINA_BAY_SANDS, MARINA_BAY_SANDS)).toBe(0);
    });

    it('returns kilometres between two known Singapore points', () => {
        // Marina Bay Sands -> Changi Airport is roughly 17 km as the crow flies
        expect(haversineDistance(MARINA_BAY_SANDS, CHANGI_AIRPORT)).toBeCloseTo(17.1, 0);
    });

    it('is symmetric', () => {
        expect(haversineDistance(MARINA_BAY_SANDS, CHANGI_AIRPORT)).toBeCloseTo(
            haversineDistance(CHANGI_AIRPORT, MARINA_BAY_SANDS),
            10,
        );
    });
});

describe('calculateDistanceHelper', () => {
    const profile: SearchResultType = {
        value: 'Changi',
        key: 'k1',
        full_value: 'Changi Airport, Singapore',
        lng: CHANGI_AIRPORT[0],
        lat: CHANGI_AIRPORT[1],
    };
    const pagination = { total: 2, page: 1, pages: 1 };

    it('returns an empty result when the profile has no location', () => {
        const restaurants: RestaurantSearchResponse = { data: [makeRestaurant()], pagination };
        const result = calculateDistanceHelper({ ...profile, full_value: '' }, restaurants);
        expect(result.data).toEqual([]);
        expect(result.pagination).toEqual({ total: 0, page: 0, pages: 0 });
    });

    it('returns an empty result when restaurants are undefined', () => {
        expect(calculateDistanceHelper(profile, undefined).data).toEqual([]);
    });

    it('adds distance in km to each restaurant and keeps pagination', () => {
        const restaurants: RestaurantSearchResponse = {
            data: [makeRestaurant({ _id: 'a' }), makeRestaurant({ _id: 'b' })],
            pagination,
        };
        const result = calculateDistanceHelper(profile, restaurants);

        expect(result.data.map((r) => r._id)).toEqual(['a', 'b']);
        expect(result.data[0].distance).toBeCloseTo(17.1, 0);
        expect(result.pagination).toEqual(pagination);
    });

    it('skips restaurants without an address', () => {
        const noAddress = {
            ...makeRestaurant({ _id: 'x' }),
            address: undefined,
        } as unknown as ReturnType<typeof makeRestaurant>;
        const restaurants: RestaurantSearchResponse = {
            data: [noAddress, makeRestaurant({ _id: 'y' })],
            pagination,
        };
        expect(calculateDistanceHelper(profile, restaurants).data.map((r) => r._id)).toEqual(['y']);
    });

    it('does not mutate the input restaurants', () => {
        const original = makeRestaurant();
        calculateDistanceHelper(profile, { data: [original], pagination });
        expect(original.distance).toBeUndefined();
    });
});
