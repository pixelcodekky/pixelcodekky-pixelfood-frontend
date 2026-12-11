import { z } from 'zod';
import { SG_MOBILE_REGEX } from '@/shared/lib/validation';

export const UserFormSchema = z.object({
    email: z.string().optional(),
    name: z
        .string({ required_error: 'Name required' })
        .refine((value) => value !== '', { message: 'Name required' }),
    addressLine1: z.string().optional(),
    city: z.string().optional(),
    country: z.string().optional(),
    mobileNumber: z
        .number({ required_error: 'Mobile number required.' })
        .refine((value) => SG_MOBILE_REGEX.test(value.toString()), {
            message: 'Invalid Phone Number',
        })
        .refine((value) => value.toString().length === 8, 'Phone Number must be 8 digit long.'),
    countryCode: z
        .string({ required_error: 'Country Code required.' })
        .refine((value) => value !== 'NA', { message: 'Please select Country Code' }),
});

export type UserFormData = z.infer<typeof UserFormSchema>;
