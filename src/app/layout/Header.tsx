import { useLocation, useNavigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import MainNav from '@/app/layout/MainNav';
import pixelfootphoto from '@/assets/pixel_food_logo.png';
import { MapPin, Menu, Pencil, X } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import { HoverItem } from '@/shared/animation/AnimatedPage';
import { useDispatch } from 'react-redux';
import { EditLocationSelector, setIsEdit } from '@/features/location';

// Radix sheet: loaded after first paint, outside the main chunk. Same-size icon as fallback.
const MobileNav = lazy(() => import('@/app/layout/MobileNav'));

const Header = () => {
    const location = useLocation();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const profileState = useAppSelector((x) => x.profile);
    const isEditLocation = useAppSelector(EditLocationSelector);

    // Routes that show the delivery-location pill (they use SearchLayout's edit overlay).
    const showsLocation = /^\/(search|detail)\//.test(location.pathname);

    const handleLocationClick = () => {
        dispatch(setIsEdit());
    };

    const handleLogo = () => {
        if (profileState.full_value === '') {
            navigate('/');
        } else {
            navigate(`/search/${profileState.lng}/${profileState.lat}`);
        }
    };

    const renderAddress = () => {
        if (!profileState.full_value || !showsLocation) return null;

        return (
            <HoverItem>
                <button
                    type="button"
                    aria-label={`Delivery location: ${profileState.full_value}. Change`}
                    aria-expanded={isEditLocation.isEdit}
                    className="flex flex-col items-center rounded-full bg-muted px-3 py-1.5 transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={(e) => {
                        e.stopPropagation();
                        handleLocationClick();
                    }}
                >
                    <div className="flex items-center gap-2 justify-center">
                        <MapPin className="text-primary" size={18} />
                        <span className="max-w-[260px] truncate text-sm font-semibold">
                            {profileState.full_value}
                        </span>
                        {isEditLocation.isEdit ? (
                            <X size={15} strokeWidth={2.5} />
                        ) : (
                            <Pencil size={15} />
                        )}
                    </div>
                </button>
            </HoverItem>
        );
    };

    return (
        <header className="border-b bg-background px-4 py-3 shadow-sm md:px-6">
            {/* Desktop */}
            <div className="hidden md:flex md:justify-between items-center">
                <button
                    type="button"
                    onClick={handleLogo}
                    aria-label="Pixel Food home"
                    className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <img
                        src={pixelfootphoto}
                        alt=""
                        className="size-[60px] rounded-full object-cover dark:bg-foreground"
                    />
                </button>
                <div className="flex items-center flex-1 justify-center px-4">
                    {renderAddress()}
                </div>
                <div className="flex items-center">
                    <MainNav />
                </div>
            </div>

            {/* Mobile */}
            <div className="flex md:hidden justify-between items-center">
                <button
                    type="button"
                    onClick={handleLogo}
                    aria-label="Pixel Food home"
                    className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <img
                        src={pixelfootphoto}
                        alt=""
                        className="size-[60px] rounded-full object-cover dark:bg-foreground"
                    />
                </button>
                <Suspense
                    fallback={
                        <span className="flex items-center gap-2" aria-hidden>
                            <span className="size-9" />
                            <Menu className="text-primary" />
                        </span>
                    }
                >
                    <MobileNav />
                </Suspense>
            </div>
            <div className="flex md:hidden justify-center items-center mt-1">{renderAddress()}</div>
        </header>
    );
};

export default Header;
