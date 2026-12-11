import type { Feature } from '@/features/location';

/** Minimal Mapbox geocoder feature as returned (in `payload`) by the backend geocoder. */
export const makeFeature = (
    name: string,
    fullAddress: string,
    { lat, lng }: { lat: number; lng: number },
    id = `mbx.${name.toLowerCase().replace(/\s+/g, '-')}`,
): Feature =>
    ({
        type: 'Feature',
        id,
        geometry: { type: 'Point', coordinates: [lng, lat] },
        properties: {
            mapbox_id: id,
            feature_type: 'address',
            full_address: fullAddress,
            name,
            name_preferred: name,
            coordinates: { latitude: lat, longitude: lng },
            place_formatted: fullAddress,
        },
    }) as unknown as Feature;
