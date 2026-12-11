import { describe, expect, it } from 'vitest';
import { restaurantKeys } from './queryKeys';

const coords = { lat: 1.3521, lng: 103.8198 };
const search = { searchQuery: 'laksa', page: 1, selectedCuisines: [], sortOption: 'bestmatch' };

describe('restaurantKeys', () => {
    it('nests every key under the feature root for bulk invalidation', () => {
        expect(restaurantKeys.search(search, coords).slice(0, 2)).toEqual(
            restaurantKeys.searches(),
        );
        expect(restaurantKeys.detail('r1', coords).slice(0, 2)).toEqual(restaurantKeys.details());
        expect(restaurantKeys.searches()[0]).toBe(restaurantKeys.all[0]);
    });

    it('includes every request input in the key', () => {
        expect(restaurantKeys.detail('r1', coords)).toEqual([
            'restaurants',
            'detail',
            'r1',
            coords,
        ]);
        expect(restaurantKeys.search(search, coords)).toEqual([
            'restaurants',
            'search',
            search,
            coords,
        ]);
    });

    it('produces different keys when the delivery location changes', () => {
        expect(restaurantKeys.detail('r1', coords)).not.toEqual(
            restaurantKeys.detail('r1', { lat: 1.29, lng: 103.85 }),
        );
    });
});
