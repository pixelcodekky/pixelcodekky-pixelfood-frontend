import { describe, expect, it } from 'vitest';
import { UserFormSchema } from './schemas';

const valid = { name: 'Tan Ah Kow', mobileNumber: 91234567, countryCode: 'SG' };
const messages = (input: unknown) => {
    const result = UserFormSchema.safeParse(input);
    return result.success ? [] : result.error.issues.map((i) => i.message);
};

describe('UserFormSchema', () => {
    it('accepts a valid Singapore profile', () => {
        expect(messages(valid)).toEqual([]);
    });

    it('requires a name', () => {
        expect(messages({ ...valid, name: '' })).toContain('Name required');
    });

    it('rejects a non-SG mobile number', () => {
        expect(messages({ ...valid, mobileNumber: 61234567 })).toContain('Invalid Phone Number');
    });

    it('rejects the "NA" country code placeholder', () => {
        expect(messages({ ...valid, countryCode: 'NA' })).toContain('Please select Country Code');
    });
});
