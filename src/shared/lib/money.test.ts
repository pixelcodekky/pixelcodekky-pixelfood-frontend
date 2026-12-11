import { describe, expect, it } from 'vitest';
import { formatSGD } from './money';

describe('formatSGD', () => {
    it.each([
        [0, 'S$0.00'],
        [450, 'S$4.50'],
        [1999, 'S$19.99'],
        [100000, 'S$1000.00'],
    ])('formats %i cents as %s', (cents, expected) => {
        expect(formatSGD(cents)).toBe(expected);
    });
});
