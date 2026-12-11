import { describe, expect, it } from 'vitest';
import { SG_MOBILE_REGEX } from './validation';

describe('SG_MOBILE_REGEX', () => {
    it.each(['81234567', '91234567'])('accepts %s', (n) =>
        expect(SG_MOBILE_REGEX.test(n)).toBe(true),
    );
    it.each(['61234567', '71234567', '9123456', '912345678', '9123456a'])('rejects %s', (n) =>
        expect(SG_MOBILE_REGEX.test(n)).toBe(false),
    );
});
