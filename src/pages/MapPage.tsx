import ShowOnMapDefault from '@/components/map/MapSideBar';
import { MapGLDefault } from '@/components/map/MapGLDefault';
import { AnimatedPage } from '@/animotion/AnimatedPage';
import SearchFooter from '@/components/search/SearchFooter';

export const MapPage = () => {
    return (
        <AnimatedPage>
            <ShowOnMapDefault>
                <MapGLDefault />
            </ShowOnMapDefault>
            <div className="flex flex-row p-5">
                <SearchFooter />
            </div>
        </AnimatedPage>
    );
};
