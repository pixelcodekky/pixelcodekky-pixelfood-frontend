import { describe, expect, it } from 'vitest';
import { editLocationReducer as reducer, setIsEdit } from './editLocationSlice';

describe('EditLocationSlice', () => {
    it('starts not editing', () => {
        expect(reducer(undefined, { type: 'init' })).toEqual({ isEdit: false });
    });

    it('setIsEdit toggles the flag', () => {
        const on = reducer(undefined, setIsEdit());
        expect(on.isEdit).toBe(true);
        expect(reducer(on, setIsEdit()).isEdit).toBe(false);
    });
});
