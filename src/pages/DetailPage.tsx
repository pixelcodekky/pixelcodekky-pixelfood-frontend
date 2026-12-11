import { env } from '@/shared/config/env';
import { useGetRestaurant } from '@/api/RestaurantApi';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import MenuItem from '@/components/MenuItem';
import OrderSummary from '@/components/OrderSummary';
import RestaurantInfo from '@/components/RestaurantInfo';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Card, CardFooter } from '@/components/ui/card';
import { useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/statemgmt/hooks';
import { updateCart, clearCart } from '@/statemgmt/cart/CartSlice';
import { useNavigate, useParams } from 'react-router-dom';
import { MenuItem as MenuItemType } from '../types';
import CheckoutButton from '@/components/CheckoutButton';
import { useCreateCheckoutSession } from '@/api/OrderApi';
import { Button } from '@/components/ui/button';
import { CircleArrowLeft, ShoppingBasket } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogTrigger,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { CheckoutAddressFormData } from '@/common/FormSchemas';
import { getCartTotals } from '@/common/cartTotals';

export type CartItem = {
    _id: string;
    name: string;
    price: number;
    quantity: number;
};

const DetailPage = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const profileState = useAppSelector((x) => x.profile);
    const cartState = useAppSelector((x) => x.cart);

    const { restaurantId } = useParams();
    const { restaurant, isLoading: isRestaurantLoading } = useGetRestaurant(restaurantId);

    useEffect(() => {
        if (profileState.full_value === '') {
            navigate({ pathname: `/` });
        }
    }, [profileState.full_value, navigate]);
    const { createCheckoutSession, isLoading: isCheckoutLoading } = useCreateCheckoutSession();

    const [showCartWarning, setShowCartWarning] = useState(
        () =>
            !!(
                cartState.restaurantId &&
                cartState.restaurantId !== restaurantId &&
                cartState.totalItems > 0
            ),
    );

    const [cartItems, setCardItems] = useState<CartItem[]>(() => {
        const storedCartItems = sessionStorage.getItem(`cartItems-${restaurantId}`);
        return storedCartItems ? JSON.parse(storedCartItems) : [];
    });

    useEffect(() => {
        sessionStorage.setItem(`cartItems-${restaurantId}`, JSON.stringify(cartItems));
    }, [cartItems, restaurantId]);

    useEffect(() => {
        if (!restaurantId || showCartWarning) return;
        const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        if (totalItems > 0) {
            dispatch(updateCart({ restaurantId, totalItems }));
        } else {
            dispatch(clearCart());
        }
    }, [cartItems, restaurantId, dispatch, showCartWarning]);

    const gstvalue = env.gstPercent;

    const addToCart = (menuItem: MenuItemType, isAdd: boolean) => {
        setCardItems((prev) => {
            const existingCartItem = prev.find((cartItem) => cartItem._id === menuItem._id);
            let updatedCartItem;

            if (existingCartItem) {
                if (isAdd) {
                    updatedCartItem = prev.map((cartItem) =>
                        cartItem._id === menuItem._id
                            ? { ...cartItem, quantity: cartItem.quantity + 1 }
                            : cartItem,
                    );
                } else {
                    const updatedQty = prev.find((x) => x._id === menuItem._id)?.quantity ?? 0;
                    if (updatedQty - 1 <= 0) {
                        updatedCartItem = prev.filter((item) => item._id !== menuItem._id);
                    } else {
                        updatedCartItem = prev.map((cartItem) =>
                            cartItem._id === menuItem._id
                                ? { ...cartItem, quantity: cartItem.quantity - 1 }
                                : cartItem,
                        );
                    }
                }
            } else {
                updatedCartItem = [
                    ...prev,
                    {
                        _id: menuItem._id,
                        name: menuItem.name,
                        price: menuItem.price,
                        quantity: 1,
                    },
                ];
            }

            return updatedCartItem;
        });
    };

    const removeFromCart = (cartItem: CartItem) => {
        setCardItems((prev) => prev.filter((item) => cartItem._id !== item._id));
    };

    const onCheckout = async (checkoutFormData: CheckoutAddressFormData) => {
        if (!restaurant) {
            return;
        }

        const checkoutData = {
            cartItems: cartItems.map((cartItem) => ({
                menuItemId: cartItem._id,
                name: cartItem.name,
                quantity: cartItem.quantity.toString(),
                price: 0,
            })),
            restaurantId: restaurant?._id,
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
            gst: gstvalue,
            deliveryfee: restaurant.deliveryPrice,
        };

        const data = await createCheckoutSession(checkoutData);

        window.location.href = data.url; // redirect to stripe;
    };

    if (isRestaurantLoading || !restaurant) {
        return <LoadingSkeleton />;
    }

    const cartTotals = getCartTotals(cartItems, restaurant.deliveryPrice, gstvalue);
    const getTotalWithoutDelivery = () => cartTotals.subtotal;
    const getTotalCostWithGST = () => cartTotals.totalWithGst;
    const getGSTcost = () => cartTotals.gst;

    const handleRedirectPrevPage = () => {
        navigate(-1);
    };

    const handleCartWarningConfirm = () => {
        sessionStorage.removeItem(`cartItems-${cartState.restaurantId}`);
        dispatch(clearCart());
        setShowCartWarning(false);
    };

    const handleCartWarningCancel = () => {
        navigate(-1);
    };

    const renderOrderSummary = (classname: string) => {
        return (
            <Card className={classname}>
                <OrderSummary
                    restaurant={restaurant}
                    cartItems={cartItems}
                    removeFromCart={removeFromCart}
                    getgst={getGSTcost}
                    gettotalwithgst={getTotalCostWithGST}
                    gettotalwithoutdelivery={getTotalWithoutDelivery}
                />
                <CardFooter>
                    <CheckoutButton
                        isLoading={isCheckoutLoading}
                        disabled={cartItems.length === 0}
                        onCheckout={onCheckout}
                    />
                </CardFooter>
            </Card>
        );
    };

    return (
        <div className="flex flex-col relative gap-4">
            <Dialog open={showCartWarning} onOpenChange={() => {}}>
                <DialogContent className="max-w-sm" onInteractOutside={(e) => e.preventDefault()}>
                    <DialogHeader>
                        <DialogTitle>Start a new order?</DialogTitle>
                        <DialogDescription>
                            Your current cart items from a previous restaurant will be removed. Do
                            you want to continue?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="flex-row justify-end gap-2 sm:gap-2">
                        <Button variant="outline" onClick={handleCartWarningCancel}>
                            Cancel
                        </Button>
                        <Button
                            className="bg-green-700 hover:bg-green-600"
                            onClick={handleCartWarningConfirm}
                        >
                            OK
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <AspectRatio ratio={16 / 4}>
                <img src={restaurant.imageUrl} className="rounded-md object-cover h-full w-full" />
            </AspectRatio>
            <div className="flex flex-col gap-1">
                <div className="flex justify-normal">
                    <Button
                        variant="link"
                        className="text-green-500 gap-2"
                        onClick={handleRedirectPrevPage}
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
                                    addquantity={() => addToCart(item, true)}
                                    minusquantity={() => addToCart(item, false)}
                                    currentQty={
                                        cartItems.find((x) => x._id === item._id)?.quantity ?? 0
                                    }
                                />
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="hidden lg:block">{renderOrderSummary('')}</div>
            </div>
            <div className="lg:hidden fixed inset-x-0 bottom-0 w-full h-auto bg-white p-2">
                <Dialog>
                    <DialogTrigger asChild>
                        <Button className="w-full h-15 bg-green-700 hover:bg-green-600 justify-between shadow-md">
                            <div className="relative">
                                <span className="absolute w-5 h-5 bottom-6 left-8 bg-white text-green-400 border-black rounded-full font-sm">
                                    {cartItems.reduce((total, item) => total + item.quantity, 0)}
                                </span>
                                <ShoppingBasket size={40} />
                            </div>
                            <span className="text-xl">View Order</span>
                            <div className="flex flex-col">
                                <span className="font-bold text-xl">
                                    S$ {getTotalCostWithGST()}
                                </span>
                                <small className="text-xs">Delivery & GST inclusive</small>
                            </div>
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-[625px] md:min-w-[700px] bg-gray-50">
                        {renderOrderSummary('mt-5')}
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
};

export default DetailPage;
