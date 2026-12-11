import { RestaurantSearchResponse, SearchResultType } from '@/types';

/** Great-circle distance in km between two [lon, lat] points. */
export const haversineDistance = (
    pointAlonlat: [number, number],
    pointBlonlat: [number, number],
): number => {
    const toRadians = (degrees: number): number => degrees * (Math.PI / 180);

    const [lon1, lat1] = pointAlonlat;
    const [lon2, lat2] = pointBlonlat;

    const R = 6371;
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) *
            Math.cos(toRadians(lat2)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in kilometer
};

export const calculateDistanceHelper = (
    profile: SearchResultType,
    restaurants?: RestaurantSearchResponse,
): RestaurantSearchResponse => {
    const results: RestaurantSearchResponse = {
        data: [],
        pagination: {
            total: 0,
            page: 0,
            pages: 0,
        },
    };
    if (profile.full_value !== '' && restaurants !== undefined && restaurants.data.length > 0) {
        const pointA: [number, number] = [profile.lng, profile.lat];
        for (const restaurant of restaurants.data) {
            const tmpRestaurant = { ...restaurant };
            if (tmpRestaurant.address !== undefined) {
                const pointB: [number, number] = [
                    tmpRestaurant.address.lon,
                    tmpRestaurant.address.lat,
                ];
                const distance = haversineDistance(pointA, pointB);

                tmpRestaurant.distance = distance;
                results.data.push(tmpRestaurant);
            }
        }
        results.pagination = restaurants.pagination;
    }

    return results;
};
