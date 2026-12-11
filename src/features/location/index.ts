// Public API of the location feature (delivery location, geocoding, map view).
// Other features import only from here.
export { MapPage } from './pages/MapPage';
export { default as SearchLayout } from './pages/SearchLayout';
export { default as LocationFromUrl } from './pages/LocationFromUrl';

// Delivery-location picker, reused by the home page and the address form
export { default as SearchBarGeolocation } from './components/SearchBarGeolocation';
export { default as SearchResultList } from './components/SearchResultList';
export { default as SavedAddressList } from './components/SavedAddressList';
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
