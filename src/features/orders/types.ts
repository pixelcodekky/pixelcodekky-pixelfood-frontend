import type { User } from '@/features/profile';
import type { Restaurant } from '@/features/restaurants';

export type OrderStatus = 'placed' | 'paid' | 'inProgress' | 'outForDelivery' | 'delivered';

export type Order = {
    _id?: string;
    restaurant: Restaurant;
    user: User;
    cartItems: {
        menuItemId: string;
        name: string;
        quantity: number;
        price?: number;
    }[];
    deliveryDetails: {
        email: string;
        name: string;
        mobileNumber: number;
        countryCode: string;
        buildingName: string;
        floor: string;
        unitNumber: string;
        deliveryInstruction: string;
        fullName: string;
        lat?: number;
        lng?: number;
    };
    totalAmount: number;
    status: OrderStatus;
    createdAt: Date;
    restaurantId: string;
    gst: number;
    deliveryfee?: number;
};
