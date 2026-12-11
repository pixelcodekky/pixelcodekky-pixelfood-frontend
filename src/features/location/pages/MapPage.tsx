import MapSideBar from '../components/MapSideBar';
import { MapGLDefault } from '../components/MapGLDefault';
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
