import { z } from 'zod';

export const RestaurantFormSchema = z
    .object({
        restaurantName: z.string({
            required_error: 'Please enter a name for the restaurant.',
        }),
        city: z.string({
            required_error: 'Please enter a name for the City.',
        }),
        country: z.string({
            required_error: 'Please enter a name for the country.',
        }),
        deliveryPrice: z.coerce.number({
            required_error: 'delivery price is required',
            invalid_type_error: 'must be a valid number',
        }),
        estimatedDeliveryTime: z.coerce.number({
            required_error: 'estimated delivery time is required',
            invalid_type_error: 'must be a valid number',
        }),
        cuisines: z.array(z.string()).nonempty({
            message: 'Please select at least one item',
        }),
        menuItems: z.array(
            z.object({
                name: z.string().min(1, 'name is required'),
                price: z.coerce.number().min(1, 'price is required'),
            }),
        ),
        imageUrl: z.string().optional(),
        imageFile: z.instanceof(File, { message: 'image is required' }).optional(),
    })
    .refine((data) => data.imageUrl || data.imageFile, {
        message: 'Either an image URL or image File must be provided',
        path: ['imageFile'],
    });

export type RestaurantFormData = z.infer<typeof RestaurantFormSchema>;
