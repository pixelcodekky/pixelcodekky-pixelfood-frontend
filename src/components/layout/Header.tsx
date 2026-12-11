import { useLocation, useNavigate } from 'react-router-dom';
import MobileNav from '@/components/layout/MobileNav';
import MainNav from '@/components/layout/MainNav';
import pixelfootphoto from '@/assets/pixel_food_logo.png';
import { MapPin, Pencil, X } from 'lucide-react';
import { useAppSelector } from '@/statemgmt/hooks';
import { HoverItem } from '@/animotion/AnimatedPage';
import { useDispatch } from 'react-redux';
import { EditLocationSelector, setIsEdit } from '@/statemgmt/location/EditLocationSlice';

const Header = () => {
    const location = useLocation();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const profileState = useAppSelector((x) => x.profile);
    const isEditLocation = useAppSelector(EditLocationSelector);

    const isSearchRoute = location.pathname.startsWith('/search');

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
        if (!profileState.full_value || !isSearchRoute) return null;

        return (
            <HoverItem>
                <div
                    className="flex flex-col items-center p-1 rounded-md bg-gray-50 hover:cursor-pointer hover:bg-green-200"
                    onClick={(e) => {
                        e.stopPropagation();
                        handleLocationClick();
                    }}
                >
                    <div className="flex items-center gap-2 justify-center">
                        <MapPin className="text-green-500" size={18} />
                        <label className="text-sm font-bold cursor-pointer truncate max-w-[260px]">
                            {profileState.full_value}
                        </label>
                        {isEditLocation.isEdit ? (
                            <X size={15} strokeWidth={2.5} />
                        ) : (
                            <Pencil size={15} />
                        )}
                    </div>
                </div>
            </HoverItem>
        );
    };

    return (
        <div className="p-4 border-b-2 border-b-white-800 py-3 shadow-md">
            {/* Desktop */}
            <div className="hidden md:flex md:justify-between items-center">
                <img
                    src={pixelfootphoto}
                    alt="Pixel Food Delivery"
                    className="font-bold w-[60px] h-[60px] object-cover cursor-pointer"
                    onClick={handleLogo}
                />
                <div className="flex items-center flex-1 justify-center px-4">
                    {renderAddress()}
                </div>
                <div className="flex items-center">
                    <MainNav />
                </div>
            </div>

            {/* Mobile */}
            <div className="flex md:hidden justify-between items-center">
                <img
                    src={pixelfootphoto}
                    alt="Pixel Food Delivery"
                    className="font-bold w-[60px] h-[60px] object-cover cursor-pointer"
                    onClick={handleLogo}
                />
                <MobileNav />
            </div>
            <div className="flex md:hidden justify-center items-center mt-1">{renderAddress()}</div>
        </div>
    );
};

export default Header;
