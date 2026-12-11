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

type Located = { address?: { lat: number; lon: number }; distance?: number };
type Pagination = { total: number; page: number; pages: number };
type Origin = { full_value: string; lat: number; lng: number };

/**
 * Adds `distance` (km from `origin`) to every item that has an address; items without one are
 * dropped. Returns an empty page when there is no origin or no items. Inputs are not mutated.
 */
export const calculateDistanceHelper = <T extends Located>(
    origin: Origin,
    list?: { data: T[]; pagination: Pagination },
): { data: T[]; pagination: Pagination } => {
    if (origin.full_value === '' || !list || list.data.length === 0) {
        return { data: [], pagination: { total: 0, page: 0, pages: 0 } };
    }
    const from: [number, number] = [origin.lng, origin.lat];
    const data = list.data
        .filter((item) => item.address !== undefined)
        .map((item) => ({
            ...item,
            distance: haversineDistance(from, [item.address!.lon, item.address!.lat]),
        }));
    return { data, pagination: list.pagination };
};
