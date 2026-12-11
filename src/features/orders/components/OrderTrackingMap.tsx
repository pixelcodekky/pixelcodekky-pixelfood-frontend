import { env } from '@/shared/config/env';
import { useState, useEffect, useRef } from 'react';
import Map, { Source, Layer, Marker, NavigationControl, MapRef } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useThemedMapStyle } from '@/shared/theme';
import Pin from '@/shared/components/map/Pin';
import CurrentPin from '@/shared/components/map/CurrentPin';
import { useAppSelector } from '@/app/hooks';
import { MapViewSelector } from '@/features/location';

const TOKEN = env.mapboxToken;

type Coord = [number, number]; // [lng, lat]

type Props = {
    restaurantCoords: Coord;
    deliveryCoords: Coord | null;
    restaurantName: string;
};

type RouteInfo = {
    distance: number; // metres
    duration: number; // seconds
};

const OrderTrackingMap = ({ restaurantCoords, deliveryCoords, restaurantName }: Props) => {
    const mapState = useAppSelector(MapViewSelector);
    const themedMapStyle = useThemedMapStyle(mapState.mapStyle);
    const mapRef = useRef<MapRef>(null);
    const [routeData, setRouteData] = useState<GeoJSON.Feature | null>(null);
    const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);

    // Primitive deps so the route refetches only when the coordinates actually change
    const [rLng, rLat] = restaurantCoords;
    const dLng = deliveryCoords?.[0];
    const dLat = deliveryCoords?.[1];

    // Fetch route from Mapbox Directions API
    useEffect(() => {
        if (dLng === undefined || dLat === undefined) return;

        const fetchRoute = async () => {
            try {
                const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${rLng},${rLat};${dLng},${dLat}?geometries=geojson&access_token=${TOKEN}`;
                const res = await fetch(url);
                const data = await res.json();
                if (data.routes?.length > 0) {
                    const route = data.routes[0];
                    setRouteData({
                        type: 'Feature',
                        geometry: route.geometry,
                        properties: {},
                    });
                    setRouteInfo({ distance: route.distance, duration: route.duration });
                }
            } catch {
                // route unavailable — markers still shown
            }
        };

        fetchRoute();
    }, [rLng, rLat, dLng, dLat]);

    // Fit map bounds to show both markers once map loads
    const handleMapLoad = () => {
        if (!mapRef.current || !deliveryCoords) return;
        const lngs = [restaurantCoords[0], deliveryCoords[0]];
        const lats = [restaurantCoords[1], deliveryCoords[1]];
        mapRef.current.fitBounds(
            [
                [Math.min(...lngs), Math.min(...lats)],
                [Math.max(...lngs), Math.max(...lats)],
            ],
            { padding: 80, duration: 1000 },
        );
    };

    const formatDistance = (m: number) =>
        m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;

    const formatDuration = (s: number) => {
        const mins = Math.round(s / 60);
        return mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)}h ${mins % 60}min`;
    };

    return (
        <div className="relative w-full h-full">
            {/* Distance / ETA badge */}
            {routeInfo && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 bg-white rounded-full px-4 py-1 shadow-md text-sm font-semibold text-green-700 flex gap-3 pointer-events-none whitespace-nowrap">
                    <span>{formatDistance(routeInfo.distance)}</span>
                    <span className="text-gray-300">|</span>
                    <span>{formatDuration(routeInfo.duration)} drive</span>
                </div>
            )}

            {/* Legend */}
            <div className="absolute bottom-14 left-3 z-10 bg-white rounded-lg px-3 py-2 shadow-md text-xs space-y-1 pointer-events-none">
                <div className="flex items-center gap-2">
                    <Pin size={14} />
                    <span className="text-gray-600 truncate max-w-[140px]">{restaurantName}</span>
                </div>
                {deliveryCoords && (
                    <div className="flex items-center gap-2">
                        <CurrentPin size={14} />
                        <span className="text-gray-600">Delivery address</span>
                    </div>
                )}
            </div>

            <Map
                ref={mapRef}
                initialViewState={{
                    longitude: restaurantCoords[0],
                    latitude: restaurantCoords[1],
                    zoom: 14,
                }}
                style={{ width: '100%', height: '100%' }}
                mapStyle={themedMapStyle}
                mapboxAccessToken={TOKEN}
                onLoad={handleMapLoad}
            >
                <NavigationControl position="bottom-right" showCompass={false} />

                {/* Restaurant origin marker */}
                <Marker
                    longitude={restaurantCoords[0]}
                    latitude={restaurantCoords[1]}
                    anchor="bottom"
                >
                    <Pin size={32} />
                </Marker>

                {/* Delivery destination marker */}
                {deliveryCoords && (
                    <Marker
                        longitude={deliveryCoords[0]}
                        latitude={deliveryCoords[1]}
                        anchor="bottom"
                    >
                        <CurrentPin size={32} className="animate-bounce" />
                    </Marker>
                )}

                {/* Route line */}
                {routeData && (
                    <Source type="geojson" data={routeData}>
                        <Layer
                            id="route-line"
                            type="line"
                            layout={{ 'line-join': 'round', 'line-cap': 'round' }}
                            paint={{
                                'line-color': '#16a34a',
                                'line-width': 4,
                                'line-opacity': 0.85,
                            }}
                        />
                    </Source>
                )}
            </Map>
        </div>
    );
};

export default OrderTrackingMap;
