import MapSideBar from '../components/map/MapSideBar';
import { MapGLDefault } from '../components/map/MapGLDefault';
import { AnimatedPage } from '@/shared/animation/AnimatedPage';
import SearchFooter from '../components/SearchFooter';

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
