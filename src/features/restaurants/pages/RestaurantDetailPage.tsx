import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CircleArrowLeft } from 'lucide-react';
import LoadingSkeleton from '@/components/common/LoadingSkeleton';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Button } from '@/components/ui/button';
import { CartPanel, MobileCartBar, ReplaceCartDialog, useCart } from '@/features/cart';
import { CheckoutButton } from '@/features/checkout';
import { useAppSelector } from '@/statemgmt/hooks';
import { useGetRestaurant } from '../api/useRestaurantApi';
import RestaurantInfo from '../components/RestaurantInfo';
import RestaurantMenu from '../components/RestaurantMenu';

const RestaurantDetailPage = () => {
    const navigate = useNavigate();
    const { restaurantId } = useParams();
    const hasLocation = useAppSelector((x) => x.profile.full_value) !== '';
    const cart = useCart();

    const { restaurant, isLoading } = useGetRestaurant(restaurantId);

    // Restaurants are location-based: without a delivery location, start from the home page.
    useEffect(() => {
        if (!hasLocation) navigate({ pathname: '/' });
    }, [hasLocation, navigate]);

    if (isLoading || !restaurant) {
        return <LoadingSkeleton />;
    }

    // While the cart belongs to another restaurant, this menu shows nothing in the cart.
    const cartIsHere = cart.restaurantId === restaurant._id;
    const cartPanelProps = { restaurant, checkout: <CheckoutButton restaurant={restaurant} /> };

    return (
        <div className="flex flex-col relative gap-4">
            <ReplaceCartDialog
                open={cart.belongsToOtherRestaurant(restaurant._id)}
                onConfirm={cart.clear}
                onCancel={() => navigate(-1)}
            />
            <AspectRatio ratio={16 / 4}>
                <img src={restaurant.imageUrl} className="rounded-md object-cover h-full w-full" />
            </AspectRatio>
            <div className="flex justify-normal">
                <Button
                    variant="link"
                    className="text-green-500 gap-2"
                    onClick={() => navigate(-1)}
                >
                    <CircleArrowLeft />
                    Restaurants List
                </Button>
            </div>
            <RestaurantInfo restaurant={restaurant} />
            <div className="grid lg:grid-cols-[4fr_2fr] sm:grid-col relative gap-5 md:px-3">
                <RestaurantMenu
                    menuItems={restaurant.menuItems}
                    quantityOf={(itemId) => (cartIsHere ? cart.quantityOf(itemId) : 0)}
                    onAdd={(item) => cart.add(restaurant._id, item)}
                    onDecrement={(item) => cart.decrement(item._id)}
                />
                <div className="hidden lg:block">
                    <CartPanel {...cartPanelProps} />
                </div>
            </div>
            <MobileCartBar {...cartPanelProps} />
        </div>
    );
};

export default RestaurantDetailPage;
