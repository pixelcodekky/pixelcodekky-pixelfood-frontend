// Public API of the location feature (delivery location, geocoding, map view).
// Other features import only from here.
import { lazy } from 'react';

// Pages are lazy so importing this index never pulls page code (or Mapbox) into the caller's chunk.
export const EditLocation = lazy(() => import('./components/EditLocation'));
export { default as LocationFromUrl } from './pages/LocationFromUrl';

// Delivery-location picker, reused by the home page and the address form
export { default as SearchBarGeolocation } from './components/SearchBarGeolocation';
export { default as SearchResultList } from './components/SearchResultList';
export { useGeocodingSearch } from './hooks/useGeocodingSearch';

// Geocoding API
export {
    useGeocodingForward,
    useGeocodingReverse,
    useGetcodingStaticMap,
    type GeocodingResponse,
} from './api/useGeocodingApi';
export { geocodingKeys } from './api/queryKeys';

// State
export { resetProfile, selectDeliveryLocation, setProfile } from './deliveryLocationSlice';
export { EditLocationSelector, setIsEdit } from './editLocationSlice';
export { MapViewSelector, setMapStyle, setViewport } from './mapViewSlice';

export { calculateDistanceHelper, haversineDistance } from './lib/geo';
export type { Feature, SearchResultType, ViewMapState } from './types';
