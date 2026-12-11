import { useContext } from 'react';
import { useFormContext } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form';
import { Input } from '@/shared/ui/input';
import { AddressContext } from '../addressContext';
import { MapPin } from 'lucide-react';

type Props = {
    featureName?: string;
};

const AddressDetailsSection = ({ featureName = '' }: Props) => {
    const { control } = useFormContext();
    const ctx = useContext(AddressContext);

    return (
        <>
            <div className="space-y-2">
                <div className="flex flex-row items-center justify-center">
                    <h2 className="font-medium text-2xl">Address Details</h2>
                </div>
                <div className="flex flex-row items-center justify-center gap-2 sm:text-sm">
                    <span>
                        <MapPin className="text-primary" />
                    </span>
                    <label className="font-medium text-sm">
                        {featureName !== '' ? featureName : ctx?.featureName}
                    </label>
                </div>
                <div>
                    <FormField
                        control={control}
                        name="addressName"
                        render={({ field }) => (
                            <FormItem className="">
                                <div className="flex flex-row items-center gap-2">
                                    <FormLabel>Address Name</FormLabel>
                                    <FormMessage />
                                </div>

                                <FormControl>
                                    <Input
                                        {...field}
                                        className="bg-background"
                                        placeholder="Home or Work"
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </div>
                <div>
                    <FormField
                        control={control}
                        name="buildingName"
                        render={({ field }) => (
                            <FormItem className="">
                                <div className="flex flex-row items-center gap-2">
                                    <FormLabel>Building Name</FormLabel>
                                    <FormMessage />
                                </div>
                                <FormControl>
                                    <Input
                                        {...field}
                                        className="bg-background"
                                        placeholder="HDB, Condo, Landed"
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </div>
                <div className="flex flex-cols gap-2">
                    <FormField
                        control={control}
                        name="floor"
                        render={({ field }) => (
                            <FormItem className="">
                                <div className="flex flex-row items-center gap-2">
                                    <FormLabel>Floor</FormLabel>
                                    <FormMessage />
                                </div>
                                <FormControl>
                                    <Input
                                        {...field}
                                        className="bg-background"
                                        placeholder="Floor Number"
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={control}
                        name="unitNumber"
                        render={({ field }) => (
                            <FormItem className="">
                                <div className="flex flex-row items-center gap-2">
                                    <FormLabel>Unit</FormLabel>
                                    <FormMessage />
                                </div>
                                <FormControl>
                                    <Input
                                        {...field}
                                        className="bg-background"
                                        placeholder="Unit Number"
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </div>
                <div>
                    <FormField
                        control={control}
                        name="deliveryInstruction"
                        render={({ field }) => (
                            <FormItem className="">
                                <div className="flex flex-row items-center gap-2">
                                    <FormLabel>Delivery Instruction</FormLabel>
                                    <FormMessage />
                                </div>
                                <FormControl>
                                    <Input
                                        {...field}
                                        className="bg-background"
                                        placeholder="Note to delivery, Meet me at Lobby"
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </div>
            </div>
        </>
    );
};

export default AddressDetailsSection;
