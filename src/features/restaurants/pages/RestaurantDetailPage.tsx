import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CircleArrowLeft } from 'lucide-react';
import { useCreateCheckoutSession } from '@/api/OrderApi';
import { CheckoutAddressFormData } from '@/common/FormSchemas';
import LoadingSkeleton from '@/components/common/LoadingSkeleton';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Button } from '@/components/ui/button';
import { CartPanel, MobileCartBar, ReplaceCartDialog, useCart } from '@/features/cart';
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
    const { createCheckoutSession, isLoading: isCheckoutLoading } = useCreateCheckoutSession();

    // Restaurants are location-based: without a delivery location, start from the home page.
    useEffect(() => {
        if (!hasLocation) navigate({ pathname: '/' });
    }, [hasLocation, navigate]);

    if (isLoading || !restaurant) {
        return <LoadingSkeleton />;
    }

    // TODO(phase 3c checkout): move into features/checkout.
    const onCheckout = async (formData: CheckoutAddressFormData) => {
        const data = await createCheckoutSession({
            cartItems: cart.items.map((item) => ({
                menuItemId: item._id,
                name: item.name,
                quantity: item.quantity.toString(),
                price: 0,
            })),
            restaurantId: restaurant._id,
            deliveryDetails: {
                name: formData.name,
                email: formData.email as string,
                mobileNumber: formData.mobileNumber,
                countryCode: formData.countryCode,
                buildingName: formData.buildingName || '',
                floor: formData.floor || '',
                unitNumber: formData.unitNumber || '',
                deliveryInstruction: formData.deliveryInstruction,
                fullName: formData.fullName || '',
                lat: formData.lat || 0,
                lng: formData.lng || 0,
            },
            gst: cart.gstPercent,
            deliveryfee: restaurant.deliveryPrice,
        });
        window.location.href = data.url; // Stripe-hosted checkout
    };

    // While the cart belongs to another restaurant, this menu shows nothing in the cart.
    const cartIsHere = cart.restaurantId === restaurant._id;
    const cartPanelProps = { restaurant, onCheckout, isCheckoutLoading };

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
