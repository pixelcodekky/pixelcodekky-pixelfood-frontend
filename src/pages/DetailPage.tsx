import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CircleArrowLeft } from 'lucide-react';
import { useCreateCheckoutSession } from '@/api/OrderApi';
import { useGetRestaurant } from '@/api/RestaurantApi';
import { CheckoutAddressFormData } from '@/common/FormSchemas';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import MenuItem from '@/components/MenuItem';
import RestaurantInfo from '@/components/RestaurantInfo';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Button } from '@/components/ui/button';
import { CartPanel, MobileCartBar, ReplaceCartDialog, useCart } from '@/features/cart';
import { useAppSelector } from '@/statemgmt/hooks';

const DetailPage = () => {
    const navigate = useNavigate();
    const profileState = useAppSelector((x) => x.profile);
    const cart = useCart();

    const { restaurantId } = useParams();
    const { restaurant, isLoading: isRestaurantLoading } = useGetRestaurant(restaurantId);
    const { createCheckoutSession, isLoading: isCheckoutLoading } = useCreateCheckoutSession();

    useEffect(() => {
        if (profileState.full_value === '') {
            navigate({ pathname: `/` });
        }
    }, [profileState.full_value, navigate]);

    const showCartWarning = cart.belongsToOtherRestaurant(restaurantId);

    const onCheckout = async (checkoutFormData: CheckoutAddressFormData) => {
        if (!restaurant) {
            return;
        }

        const checkoutData = {
            cartItems: cart.items.map((cartItem) => ({
                menuItemId: cartItem._id,
                name: cartItem.name,
                quantity: cartItem.quantity.toString(),
                price: 0,
            })),
            restaurantId: restaurant._id,
            deliveryDetails: {
                name: checkoutFormData.name,
                email: checkoutFormData.email as string,
                mobileNumber: checkoutFormData.mobileNumber,
                countryCode: checkoutFormData.countryCode,
                buildingName: checkoutFormData.buildingName || '',
                floor: checkoutFormData.floor || '',
                unitNumber: checkoutFormData.unitNumber || '',
                deliveryInstruction: checkoutFormData.deliveryInstruction,
                fullName: checkoutFormData.fullName || '',
                lat: checkoutFormData.lat || 0,
                lng: checkoutFormData.lng || 0,
            },
            gst: cart.gstPercent,
            deliveryfee: restaurant.deliveryPrice,
        };

        const data = await createCheckoutSession(checkoutData);

        window.location.href = data.url; // redirect to stripe;
    };

    if (isRestaurantLoading || !restaurant) {
        return <LoadingSkeleton />;
    }

    // While the cart belongs to another restaurant, this menu shows nothing in the cart.
    const quantityOf = (itemId: string) =>
        cart.restaurantId === restaurant._id ? cart.quantityOf(itemId) : 0;

    const cartPanelProps = { restaurant, onCheckout, isCheckoutLoading };

    return (
        <div className="flex flex-col relative gap-4">
            <ReplaceCartDialog
                open={showCartWarning}
                onConfirm={cart.clear}
                onCancel={() => navigate(-1)}
            />
            <AspectRatio ratio={16 / 4}>
                <img src={restaurant.imageUrl} className="rounded-md object-cover h-full w-full" />
            </AspectRatio>
            <div className="flex flex-col gap-1">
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
            </div>
            <RestaurantInfo restaurant={restaurant} />
            <div className="grid lg:grid-cols-[4fr_2fr] sm:grid-col relative gap-5 md:px-3">
                <div className="flex flex-col gap-4">
                    <span className="text-2xl font-bold tracking-tight">Menu</span>
                    <ul className="grid md:grid-cols-2 gap-4">
                        {restaurant.menuItems.map((item) => (
                            <li key={item._id}>
                                <MenuItem
                                    menuItem={item}
                                    addquantity={() => cart.add(restaurant._id, item)}
                                    minusquantity={() => cart.decrement(item._id)}
                                    currentQty={quantityOf(item._id)}
                                />
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="hidden lg:block">
                    <CartPanel {...cartPanelProps} />
                </div>
            </div>
            <MobileCartBar {...cartPanelProps} />
        </div>
    );
};

export default DetailPage;
