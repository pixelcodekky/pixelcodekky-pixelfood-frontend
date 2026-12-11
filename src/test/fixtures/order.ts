import type { Order } from '@/features/orders';
import { makeRestaurant } from './restaurant';
import { makeUser } from './user';

/** 2 × S$4.50 + 1 × S$6.00 = S$15.00 items, S$3.00 delivery, 9% GST included in S$19.62 total. */
export const makeOrder = (overrides: Partial<Order> = {}): Order => ({
    _id: 'o1',
    restaurant: makeRestaurant({
        _id: 'r1',
        restaurantName: 'Hawker One',
        estimatedDeliveryTime: 30,
    }),
    user: makeUser(),
    cartItems: [
        { menuItemId: 'm1', name: 'Chicken Rice', quantity: 2, price: 450 },
        { menuItemId: 'm2', name: 'Laksa', quantity: 1, price: 600 },
    ],
    deliveryDetails: {
        email: 'ahkow@example.sg',
        name: 'Tan Ah Kow',
        mobileNumber: 91234567,
        countryCode: 'SG',
        buildingName: 'Block 123',
        floor: '05',
        unitNumber: '12',
        deliveryInstruction: 'Leave at door',
        fullName: '123 Tampines Street 11, Singapore',
        lat: 1.3536,
        lng: 103.9447,
    },
    totalAmount: 1962,
    status: 'inProgress',
    createdAt: new Date(2026, 11, 11, 12, 0, 0),
    restaurantId: 'r1',
    gst: 9,
    deliveryfee: 300,
    ...overrides,
});
