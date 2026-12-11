import type { User } from '@/features/profile';

export const makeUser = (overrides: Partial<User> = {}): User => ({
    _id: 'u1',
    email: 'ahkow@example.sg',
    name: 'Tan Ah Kow',
    city: 'Singapore',
    country: 'Singapore',
    addressLine1: '',
    countryCode: 'SG',
    mobileNumber: 91234567,
    ...overrides,
});
