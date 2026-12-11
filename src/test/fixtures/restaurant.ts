import type { Restaurant } from '@/features/restaurants';

export const makeRestaurant = (overrides: Partial<Restaurant> = {}): Restaurant => ({
    _id: 'r1',
    user: 'u1',
    restaurantName: 'Test Kitchen',
    city: 'Singapore',
    country: 'Singapore',
    deliveryPrice: 300,
    estimatedDeliveryTime: 30,
    cuisines: ['Chinese'],
    menuItems: [
        { _id: 'm1', name: 'Chicken Rice', price: 450 },
        { _id: 'm2', name: 'Laksa', price: 600 },
    ],
    imageUrl: '',
    address: {
        display_name: 'Marina Bay Sands',
        name: 'Marina Bay Sands',
        lat: 1.2834,
        lon: 103.8607,
        city: 'Singapore',
        country: 'Singapore',
        country_code: 'SG',
        postcode: '018956',
    },
    ...overrides,
});
