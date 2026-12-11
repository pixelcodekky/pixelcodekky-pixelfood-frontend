import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CircleArrowLeft } from 'lucide-react';
import LoadingSkeleton from '@/shared/components/LoadingSkeleton';
import { AspectRatio } from '@/shared/ui/aspect-ratio';
import { Button } from '@/shared/ui/button';
import { ImageWithFallback } from '@/shared/components/ImageWithFallback';
import { CartPanel, MobileCartBar, ReplaceCartDialog, useCart } from '@/features/cart';
import { CheckoutButton } from '@/features/checkout';
import { useAppSelector } from '@/app/hooks';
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
                <ImageWithFallback
                    src={restaurant.imageUrl}
                    alt={restaurant.restaurantName}
                    className="h-full w-full rounded-lg object-cover"
                />
            </AspectRatio>
            <div className="flex justify-normal">
                <Button variant="link" className="gap-2 px-0" onClick={() => navigate(-1)}>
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
