import type { User } from '@/features/profile';
import type { UserAddress } from '@/features/address';

import { CheckoutAddressFormData, CheckoutAddressFormSchema } from '../schemas';
import { FieldErrors, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Form } from '@/shared/ui/form';
import { LoadingButton } from '@/shared/components/LoadingButton';
import { Button } from '@/shared/ui/button';
import CheckoutDeliveryAddress from './CheckoutDeliveryAddress';
import CheckoutDeliveryUserInfo from './CheckoutDeliveryUserInfo';
import { useAppSelector } from '@/app/hooks';

type Props = {
    currentUser: User;
    selectedAddress: UserAddress;
    onSave: (userProfileData: CheckoutAddressFormData) => void;
    isLoading: boolean;
    buttonText: string;
};

const CheckoutDelivery = ({
    currentUser,
    selectedAddress,
    onSave,
    isLoading,
    buttonText,
}: Props) => {
    const profileState = useAppSelector((x) => x.profile);

    const form = useForm<CheckoutAddressFormData>({
        resolver: zodResolver(CheckoutAddressFormSchema),
        defaultValues: {
            ...currentUser,
            ...selectedAddress,
            // Prefer the saved address location; fall back to the current search profile.
            // UserAddress uses `lon` while the form schema uses `lng` — map explicitly.
            fullName: selectedAddress.fullName || profileState.full_value || '',
            lat: selectedAddress.lat || profileState.lat || 0,
            lng: selectedAddress.lon || profileState.lng || 0,
        },
    });

    const onSubmit = (formJson: CheckoutAddressFormData) => {
        onSave(formJson);
    };

    const onInvalid = (error: FieldErrors<CheckoutAddressFormData>) => {
        console.log(error);
        toast.error(`Something went wrong, please try again.`);
    };

    return (
        <>
            <div>
                <h1 className="text-xl font-medium">Delivery Information</h1>
                <div className="space-y-2">
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit, onInvalid)}
                            className="space-y-4 rounded-lg"
                        >
                            <div>
                                <CheckoutDeliveryUserInfo />
                            </div>
                            <div className="space-y-2">
                                <CheckoutDeliveryAddress />
                            </div>
                            <div className="flex flex-row items-center justify-between">
                                {isLoading ? (
                                    <LoadingButton />
                                ) : (
                                    <Button type="submit" className="bg-green-600">
                                        {buttonText}
                                    </Button>
                                )}
                            </div>
                        </form>
                    </Form>
                </div>
            </div>
        </>
    );
};

export default CheckoutDelivery;
