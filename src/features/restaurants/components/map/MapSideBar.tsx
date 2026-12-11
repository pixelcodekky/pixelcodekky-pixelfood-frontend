import React from 'react';
import './MapSideBar.css';
import { FilterIcon, Layers, List } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapFilter } from './MapFilter';
import { useDispatch } from 'react-redux';
import { MapViewSelector, setMapStyle } from '@/features/location';
import { useAppSelector } from '@/app/hooks';
import { MAP_STYLES } from '@/shared/theme';

type Props = {
    children: React.ReactNode;
};

const { streets: STREETS, satellite: SATELLITE } = MAP_STYLES;

const MapSideBar = ({ children }: Props) => {
    const navigate = useNavigate();
    const { lng, lat } = useParams();
    const dispatch = useDispatch();
    const mapState = useAppSelector(MapViewSelector);

    const isStreets = mapState.mapStyle === STREETS;

    const handleShowList = () => {
        navigate(`/search/${lng}/${lat}`);
    };

    const toggleMapStyle = () => {
        dispatch(setMapStyle(isStreets ? SATELLITE : STREETS));
    };

    return (
        <div>
            <div id="mapPanel" className="relative">
                <div className="absolute top-25 left-1/2 transform -translate-x-1/2 z-20 flex flex-row gap-2 py-3">
                    <MapFilter>
                        <button className="rounded-full bg-background px-4 py-2 text-primary shadow-md transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring gap-2 flex flex-row">
                            Filters
                            <FilterIcon />
                        </button>
                    </MapFilter>
                    <button
                        className="rounded-full bg-background px-4 py-2 text-primary shadow-md transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring gap-2 flex flex-row items-center"
                        onClick={toggleMapStyle}
                    >
                        {isStreets ? 'Satellite' : 'Streets'}
                        <Layers size={18} />
                    </button>
                </div>

                {children}

                <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-20">
                    <button
                        className="rounded-full bg-primary px-4 py-2 text-primary-foreground shadow-md transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 flex gap-2 flex-row justify-center"
                        onClick={handleShowList}
                    >
                        Show List
                        <List />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MapSideBar;
