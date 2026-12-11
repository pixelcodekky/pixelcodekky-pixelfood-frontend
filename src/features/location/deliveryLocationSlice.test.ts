import { describe, expect, it } from 'vitest';
import {
    deliveryLocationReducer,
    resetProfile,
    selectDeliveryLocation,
    setProfile,
} from './deliveryLocationSlice';

const marinaBay = {
    value: 'Marina Bay',
    key: 'mbx.marina-bay',
    full_value: 'Marina Bay, Singapore',
    lat: 1.2834,
    lng: 103.8607,
};

describe('deliveryLocationSlice', () => {
    it('starts with no location', () => {
        expect(deliveryLocationReducer(undefined, { type: 'init' })).toEqual({
            value: '',
            key: '',
            full_value: '',
            lat: 0,
            lng: 0,
        });
    });

    it('setProfile saves the chosen location; resetProfile clears it', () => {
        const saved = deliveryLocationReducer(undefined, setProfile(marinaBay));
        expect(saved).toEqual(marinaBay);
        expect(selectDeliveryLocation({ profile: saved })).toBe(saved);
        expect(deliveryLocationReducer(saved, resetProfile()).full_value).toBe('');
    });
});
