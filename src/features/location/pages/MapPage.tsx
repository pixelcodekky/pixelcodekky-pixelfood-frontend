import MapSideBar from '@/features/location/components/MapSideBar';
import { MapGLDefault } from '@/features/location/components/MapGLDefault';
import { AnimatedPage } from '@/animotion/AnimatedPage';
import { SearchFooter } from '@/features/restaurants';

export const MapPage = () => {
    return (
        <AnimatedPage>
            <MapSideBar>
                <MapGLDefault />
            </MapSideBar>
            <div className="flex flex-row p-5">
                <SearchFooter />
            </div>
        </AnimatedPage>
    );
};
