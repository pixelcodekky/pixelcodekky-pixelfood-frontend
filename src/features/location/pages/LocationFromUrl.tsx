import { useGeocodingReverse } from '@/features/location/api/useGeocodingApi';
import { useAppSelector } from '@/statemgmt/hooks';
import { setProfile } from '@/features/location/deliveryLocationSlice';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useParams } from 'react-router-dom';

type Props = {
    children: React.ReactNode;
};

type SearchParams = {
    lng: string;
    lat: string;
};

const LocationFromUrl = ({ children }: Props) => {
    const dispatch = useDispatch();
    const profileState = useAppSelector((x) => x.profile);
    const { lng, lat } = useParams<SearchParams>();
    const { data } = useGeocodingReverse(lng || '', lat || '');

    useEffect(() => {
        if (profileState.lat !== 0 || profileState.lng !== 0) return;
        if (!data?.payload?.length) return;

        const profile = data.payload[0];
        dispatch(
            setProfile({
                value: profile.properties.name,
                key: profile.properties.mapbox_id,
                full_value: profile.properties.full_address,
                lat: profile.properties.coordinates.latitude,
                lng: profile.properties.coordinates.longitude,
            }),
        );
    }, [data, profileState.lat, profileState.lng, dispatch]);

    return <div>{children}</div>;
};

export default LocationFromUrl;
