import {
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/shared/ui/form';
import { Input } from '@/shared/ui/input';
import { useFormContext } from 'react-hook-form';

const DetailsSection = () => {
    const { control } = useFormContext();

    return (
        <>
            <div className="space-y-2">
                <div>
                    <h2 className="text-2xl font-bold">Details</h2>
                    <FormDescription>Enter details about your restaurant</FormDescription>
                </div>
                <FormField
                    control={control}
                    name="restaurantName"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl>
                                <Input {...field} className="bg-background" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="flex gap-4">
                    <FormField
                        control={control}
                        name="city"
                        render={({ field }) => (
                            <FormItem className="flex-1">
                                <FormLabel>City</FormLabel>
                                <FormControl>
                                    <Input {...field} className="bg-background" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={control}
                        name="country"
                        render={({ field }) => (
                            <FormItem className="flex-1">
                                <FormLabel>Country</FormLabel>
                                <FormControl>
                                    <Input {...field} className="bg-background" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                <FormField
                    control={control}
                    name="deliveryPrice"
                    render={({ field }) => (
                        <FormItem className="max-w-[25%]">
                            <FormLabel>Delivery Price (SGD)</FormLabel>
                            <FormControl>
                                <Input {...field} className="bg-background" placeholder="3" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={control}
                    name="estimatedDeliveryTime"
                    render={({ field }) => (
                        <FormItem className="max-w-[25%]">
                            <FormLabel>Estimated Delivery Time</FormLabel>
                            <FormControl>
                                <Input {...field} className="bg-background" placeholder="30" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
        </>
    );
};

export default DetailsSection;
