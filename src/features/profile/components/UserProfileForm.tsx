import { zodResolver } from '@hookform/resolvers/zod';
import { FieldErrors, useForm } from 'react-hook-form';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { LoadingButton } from '@/components/common/LoadingButton';
import { Button } from '@/components/ui/button';
import { User } from '@/types';
import { useEffect } from 'react';
import { toast } from 'sonner';
import UserContactFields from './UserContactFields';
import { UserFormData, UserFormSchema } from '../schemas';

type Props = {
    currentUser: User;
    onSave: (userProfileData: UserFormData) => void;
    isLoading: boolean;
    title?: string;
    buttonText?: string;
};

export const UserProfileForm = ({
    onSave,
    isLoading,
    currentUser,
    title = 'Profile',
    buttonText = 'Submit',
}: Props) => {
    const form = useForm<UserFormData>({
        resolver: zodResolver(UserFormSchema),
        defaultValues: currentUser,
    });
    useEffect(() => {
        form.reset(currentUser);
    }, [currentUser, form]);

    const onInvalid = (errors: FieldErrors<UserFormData>) => {
        console.log(errors);
        toast.error(`Something went wrong, please try again.`);
    };

    return (
        <>
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSave, onInvalid)}
                    className="space-y-2 rounded-lg"
                >
                    <div>
                        <h2 className="text-2xl font-bold">{title}</h2>
                        {/* <FormDescription>
                    View | Change
                </FormDescription> */}
                    </div>

                    <UserContactFields />

                    <div className="hidden flex flex-col md:flex-row gap-4">
                        <FormField
                            control={form.control}
                            name="country"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Country</FormLabel>
                                    <FormControl>
                                        <Input {...field} className="bg-white" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="city"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>City</FormLabel>
                                    <FormControl>
                                        <Input {...field} className="bg-white" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    <div className="hidden flex flex-col md:flex-row md:w-2/4 gap-4">
                        <FormField
                            control={form.control}
                            name="addressLine1"
                            render={({ field }) => (
                                <FormItem className="flex-1">
                                    <FormLabel>Address</FormLabel>
                                    <FormControl>
                                        <Input {...field} className="bg-white" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <div className="pt-10">
                        {isLoading ? (
                            <LoadingButton />
                        ) : (
                            <Button
                                type="submit"
                                className="bg-green-500 hover:bg-white hover:text-black"
                            >
                                {buttonText}
                            </Button>
                        )}
                    </div>
                </form>
            </Form>
        </>
    );
};
