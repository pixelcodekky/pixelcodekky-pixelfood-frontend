import { describe, expect, it } from 'vitest';
import { AddressDetailsFormSchema, CheckoutAddressFormSchema } from './FormSchemas';

const validCheckout = {
    name: 'Tan Ah Kow',
    mobileNumber: 91234567,
    countryCode: 'SG',
    deliveryInstruction: 'Leave at door',
};

describe('CheckoutAddressFormSchema', () => {
    it('accepts a valid Singapore checkout', () => {
        expect(CheckoutAddressFormSchema.safeParse(validCheckout).success).toBe(true);
    });

    it.each([81234567, 91234567])('accepts SG mobile %i', (mobileNumber) => {
        expect(CheckoutAddressFormSchema.safeParse({ ...validCheckout, mobileNumber }).success).toBe(
            true,
        );
    });

    it.each([
        ['starts with 7', 71234567],
        ['starts with 6 (landline)', 61234567],
        ['7 digits', 9123456],
        ['9 digits', 912345678],
    ])('rejects mobile that %s', (_label, mobileNumber) => {
        const result = CheckoutAddressFormSchema.safeParse({ ...validCheckout, mobileNumber });
        expect(result.success).toBe(false);
    });

    it('requires a non-empty name', () => {
        const result = CheckoutAddressFormSchema.safeParse({ ...validCheckout, name: '' });
        expect(result.success).toBe(false);
        if (!result.success) expect(result.error.issues[0].message).toBe('required');
    });

    it('rejects the "NA" country code placeholder', () => {
        const result = CheckoutAddressFormSchema.safeParse({ ...validCheckout, countryCode: 'NA' });
        expect(result.success).toBe(false);
        if (!result.success)
            expect(result.error.issues[0].message).toBe('Please select Country Code');
    });

    it('requires a delivery instruction', () => {
        const result = CheckoutAddressFormSchema.safeParse({
            ...validCheckout,
            deliveryInstruction: undefined,
        });
        expect(result.success).toBe(false);
    });
});

describe('AddressDetailsFormSchema', () => {
    it('requires addressName', () => {
        expect(AddressDetailsFormSchema.safeParse({}).success).toBe(false);
    });

    it('accepts addressName with optional fields omitted', () => {
        expect(AddressDetailsFormSchema.safeParse({ addressName: 'Home' }).success).toBe(true);
    });
});
