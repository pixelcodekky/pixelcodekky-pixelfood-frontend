import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/shared/api';
import type { Feature } from '@/types';

/** Backend geocoder responses wrap Mapbox features in `payload`. */
export type GeocodingResponse = { payload: Feature[] };

export const geocodingKeys = {
    all: ['geocoding'] as const,
    staticMap: (lng: string, lat: string) => [...geocodingKeys.all, 'staticMap', lng, lat] as const,
    forward: (query: string) => [...geocodingKeys.all, 'forward', query] as const,
    reverse: (lng: string, lat: string) => [...geocodingKeys.all, 'reverse', lng, lat] as const,
};

// Geocoding is best-effort: failures are logged and resolve to an empty value so the
// search/map UIs keep working without a toast.

export const useGetcodingStaticMap = (lon: string, lat: string) => {
    const { data, isLoading } = useQuery({
        queryKey: geocodingKeys.staticMap(lon, lat),
        queryFn: async ({ signal }) => {
            try {
                const res = await apiRequest<{ payload: string }>(
                    `/api/geocoder/staticmap/${lat}/${lon}`,
                    { signal },
                );
                return res.payload;
            } catch (error) {
                console.log(error);
                return '';
            }
        },
        enabled: lat !== '' && lon !== '',
        retry: 1,
    });

    return { data, isLoading };
};

export const useGeocodingForward = (value: string) => {
    const { data, isLoading } = useQuery({
        queryKey: geocodingKeys.forward(value),
        queryFn: async ({ signal }) => {
            try {
                return await apiRequest<GeocodingResponse>(`/api/geocoder/forward/${value}`, {
                    signal,
                });
            } catch (error) {
                console.log(error);
                return null;
            }
        },
        enabled: value !== '',
        retry: 1,
    });

    return { data: data ?? undefined, isLoading };
};

export const useGeocodingReverse = (lng: string, lat: string) => {
    const { data, isLoading } = useQuery({
        queryKey: geocodingKeys.reverse(lng, lat),
        queryFn: async ({ signal }) => {
            try {
                return await apiRequest<GeocodingResponse>(`/api/geocoder/reverse/${lat}/${lng}`, {
                    signal,
                });
            } catch (error) {
                console.log(error);
                return null;
            }
        },
        enabled: lat !== '' && lng !== '',
        retry: 1,
    });

    return { data: data ?? undefined, isLoading };
};
