import { Form } from '@/shared/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FieldErrors, useForm } from 'react-hook-form';
import { LoadingButton } from '@/shared/components/LoadingButton';
import { Button } from '@/shared/ui/button';
import { Separator } from '@radix-ui/react-separator';
import { CuisinesSection } from './CuisinesSection';
import MenuSection from './MenuSection';
import ImageSection from './ImageSection';
import DetailsSection from './DetailsSection';
import type { Restaurant } from '@/features/restaurants';

import { RestaurantFormData, RestaurantFormSchema } from '../schemas';
import { toFormData, toFormValues } from '../lib/restaurantForm';
import { useEffect } from 'react';
import { toast } from 'sonner';

type Props = {
    restaurant?: Restaurant;
    onSave: (restaurantFormData: FormData) => void;
    isLoading: boolean;
};

const ManageRestaurantForm = ({ restaurant, onSave, isLoading }: Props) => {
    const form = useForm<RestaurantFormData>({
        resolver: zodResolver(RestaurantFormSchema),
        defaultValues: {
            cuisines: [],
            menuItems: [{ name: '', price: 0 }],
        },
    });

    useEffect(() => {
        if (restaurant) form.reset(toFormValues(restaurant));
    }, [restaurant, form]);

    const onSubmit = (values: RestaurantFormData) => onSave(toFormData(values));

    const onInvalid = (errors: FieldErrors<RestaurantFormData>) => {
        console.log(errors);
        toast.error(`Something went wrong, please try again.`);
    };

    return (
        <>
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit, onInvalid)}
                    className="space-y-4 bg-gray-50 rounded-lg md:p-10"
                >
                    <DetailsSection />
                    <Separator />
                    <CuisinesSection />
                    <Separator />
                    <MenuSection />
                    <Separator />
                    <ImageSection />
                    {isLoading ? (
                        <LoadingButton />
                    ) : (
                        <Button type="submit" className="bg-green-600">
                            Submit
                        </Button>
                    )}
                </form>
            </Form>
        </>
    );
};

export default ManageRestaurantForm;
