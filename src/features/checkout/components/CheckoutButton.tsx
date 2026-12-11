import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useGetUser } from '@/features/profile';
import { LoadingButton } from '@/components/common/LoadingButton';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { useGetUserAddress } from '@/features/address';
import { selectDeliveryLocation } from '@/features/location';
import { useAppSelector } from '@/statemgmt/hooks';
import type { Restaurant, UserAddress } from '@/types';
import { useStartCheckout } from '../hooks/useStartCheckout';
import CheckoutDeliveryForm from './CheckoutDeliveryForm';

type Props = {
    restaurant: Pick<Restaurant, '_id' | 'deliveryPrice'>;
};

const emptyAddress: UserAddress = {
    _id: '',
    user: '',
    buildingName: '',
    floor: '',
    unitNumber: '',
    deliveryInstruction: '',
    postalcode: '',
    lon: 0,
    lat: 0,
    isDefault: false,
    addressName: '',
    fullName: '',
};

/**
 * Checkout entry point: asks guests to log in; for users, opens the delivery form (prefilled from
 * the saved address matching the delivery location) and continues to Stripe.
 */
const CheckoutButton = ({ restaurant }: Props) => {
    const location = useAppSelector(selectDeliveryLocation);
    const { isAuthenticated, isLoading: isAuthLoading, loginWithRedirect } = useAuth0();
    const { pathname } = useLocation();

    const { currentUser, isLoading: isGetUserLoading } = useGetUser();
    const { getAddress } = useGetUserAddress();
    const {
        startCheckout,
        canCheckout,
        isLoading: isCheckoutLoading,
    } = useStartCheckout(restaurant);
    const [selectedAddress, setSelectedAddress] = useState<UserAddress>(emptyAddress);

    useEffect(() => {
        const match = getAddress?.find((x) => x.fullName === location.full_value);
        if (match !== undefined) setSelectedAddress(match);
    }, [getAddress, location.full_value]);

    if (!isAuthenticated) {
        return (
            <Button
                onClick={() => loginWithRedirect({ appState: { returnTo: pathname } })}
                className="bg-green-500 flex-1"
            >
                Log in to Check out
            </Button>
        );
    }

    if (isAuthLoading || !currentUser || isCheckoutLoading) {
        return <LoadingButton />;
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button disabled={!canCheckout} className="bg-green-500 flex-1">
                    Review address and Checkout
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[625px] md:min-w-[700px] bg-gray-50">
                <CheckoutDeliveryForm
                    currentUser={currentUser}
                    selectedAddress={selectedAddress}
                    onSave={startCheckout}
                    isLoading={isGetUserLoading}
                    buttonText="Continue to Payment"
                />
            </DialogContent>
        </Dialog>
    );
};

export default CheckoutButton;
