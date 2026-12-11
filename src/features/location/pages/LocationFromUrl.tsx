import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/statemgmt/hooks';
import { useGeocodingReverse } from '../api/useGeocodingApi';
import { selectDeliveryLocation, setProfile } from '../deliveryLocationSlice';

type Props = {
    children: React.ReactNode;
};

type SearchParams = {
    lng: string;
    lat: string;
};

const EPSILON = 1e-6;
const sameCoord = (a: number, b: number) => Math.abs(a - b) < EPSILON;

/**
 * The `/search/:lng/:lat` URL is the source of truth for the delivery location.
 * When it differs from the saved location (first visit, bookmark, shared link), the URL point is
 * reverse-geocoded for its labels and saved — keeping the URL's coordinates, so URL and saved
 * location agree afterwards. Normal flows already navigate to the saved coordinates: no-op.
 */
const LocationFromUrl = ({ children }: Props) => {
    const dispatch = useAppDispatch();
    const saved = useAppSelector(selectDeliveryLocation);
    const { lng, lat } = useParams<SearchParams>();

    const urlLat = Number(lat);
    const urlLng = Number(lng);
    const hasUrlPoint = lat !== undefined && lng !== undefined && !isNaN(urlLat) && !isNaN(urlLng);
    const matchesSaved =
        hasUrlPoint && sameCoord(saved.lat, urlLat) && sameCoord(saved.lng, urlLng);

    // Only look the point up when it needs saving
    const needsLookup = hasUrlPoint && !matchesSaved;
    const { data } = useGeocodingReverse(needsLookup ? lng! : '', needsLookup ? lat! : '');

    useEffect(() => {
        if (!needsLookup) return;
        const feature = data?.payload?.[0];
        if (!feature) return;

        dispatch(
            setProfile({
                value: feature.properties.name,
                key: feature.properties.mapbox_id,
                full_value: feature.properties.full_address,
                lat: urlLat,
                lng: urlLng,
            }),
        );
    }, [needsLookup, data, urlLat, urlLng, dispatch]);

    return <div>{children}</div>;
};

export default LocationFromUrl;
