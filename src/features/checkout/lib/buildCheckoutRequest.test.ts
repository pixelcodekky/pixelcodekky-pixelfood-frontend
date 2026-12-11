import { describe, expect, it } from 'vitest';
import { buildCheckoutRequest } from './buildCheckoutRequest';

const items = [
    { _id: 'm1', name: 'Chicken Rice', price: 450, quantity: 2 },
    { _id: 'm2', name: 'Laksa', price: 600, quantity: 1 },
];
const form = {
    name: 'Tan Ah Kow',
    email: 'ahkow@example.sg',
    mobileNumber: 91234567,
    countryCode: 'SG',
    deliveryInstruction: 'Leave at door',
    buildingName: 'Block 123',
    fullName: '123 Tampines Street 11',
    lat: 1.3536,
    lng: 103.9447,
};

describe('buildCheckoutRequest', () => {
    it('maps cart lines, delivery details, GST and delivery fee', () => {
        expect(buildCheckoutRequest(items, { _id: 'r1', deliveryPrice: 300 }, form, 9)).toEqual({
            cartItems: [
                { menuItemId: 'm1', name: 'Chicken Rice', quantity: '2', price: 0 },
                { menuItemId: 'm2', name: 'Laksa', quantity: '1', price: 0 },
            ],
            restaurantId: 'r1',
            deliveryDetails: {
                name: 'Tan Ah Kow',
                email: 'ahkow@example.sg',
                mobileNumber: 91234567,
                countryCode: 'SG',
                buildingName: 'Block 123',
                floor: '',
                unitNumber: '',
                deliveryInstruction: 'Leave at door',
                fullName: '123 Tampines Street 11',
                lat: 1.3536,
                lng: 103.9447,
            },
            gst: 9,
            deliveryfee: 300,
        });
    });

    it('fills optional delivery fields with safe defaults', () => {
        const minimal = {
            name: 'Ah Kow',
            mobileNumber: 81234567,
            countryCode: 'SG',
            deliveryInstruction: '',
        };
        expect(
            buildCheckoutRequest([], { _id: 'r1', deliveryPrice: 0 }, minimal, 9).deliveryDetails,
        ).toMatchObject({
            email: '',
            buildingName: '',
            floor: '',
            unitNumber: '',
            fullName: '',
            lat: 0,
            lng: 0,
        });
    });
});
