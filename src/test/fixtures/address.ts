import type { UserAddress } from '@/features/address';

export const makeAddress = (overrides: Partial<UserAddress> = {}): UserAddress => ({
    _id: 'a1',
    user: 'u1',
    buildingName: 'Block 123',
    floor: '05',
    unitNumber: '12',
    deliveryInstruction: 'Leave at door',
    postalcode: '',
    lon: 103.9447,
    lat: 1.3536,
    isDefault: false,
    addressName: 'Home',
    fullName: '123 Tampines Street 11, Singapore',
    ...overrides,
});
