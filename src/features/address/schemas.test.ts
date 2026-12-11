import { describe, expect, it } from 'vitest';
import { AddressDetailsFormSchema } from './schemas';

describe('AddressDetailsFormSchema', () => {
    it('requires addressName', () => {
        expect(AddressDetailsFormSchema.safeParse({}).success).toBe(false);
    });

    it('accepts addressName with optional fields omitted', () => {
        expect(AddressDetailsFormSchema.safeParse({ addressName: 'Home' }).success).toBe(true);
    });
});
