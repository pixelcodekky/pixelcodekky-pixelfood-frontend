import type { Restaurant } from '@/features/restaurants';

import type { RestaurantFormData } from '../schemas';

/** Cents (as stored) → dollars (as typed in the form). Keeps the cents: 2289 → 22.89. */
export const centsToDollars = (cents: number) => cents / 100;

/** Dollars (as typed) → whole cents; rounds away float noise (4.35 × 100 = 434.999…). */
export const dollarsToCents = (dollars: number) => Math.round(dollars * 100);

/** Form values for editing an existing restaurant. */
export const toFormValues = (restaurant: Restaurant): RestaurantFormData => ({
    ...restaurant,
    deliveryPrice: centsToDollars(restaurant.deliveryPrice),
    menuItems: restaurant.menuItems.map((item) => ({
        ...item,
        price: centsToDollars(item.price),
    })),
    cuisines: restaurant.cuisines as [string, ...string[]],
});

/** Multipart body for create/update (prices back to cents). */
export const toFormData = (values: RestaurantFormData): FormData => {
    const formData = new FormData();
    formData.append('restaurantName', values.restaurantName);
    formData.append('city', values.city);
    formData.append('country', values.country);
    formData.append('deliveryPrice', dollarsToCents(values.deliveryPrice).toString());
    formData.append('estimatedDeliveryTime', values.estimatedDeliveryTime.toString());
    values.cuisines.forEach((cuisine, index) => {
        formData.append(`cuisines[${index}]`, cuisine);
    });
    values.menuItems.forEach((menuItem, index) => {
        formData.append(`menuItems[${index}][name]`, menuItem.name);
        formData.append(`menuItems[${index}][price]`, dollarsToCents(menuItem.price).toString());
    });
    if (values.imageFile) {
        formData.append('imageFile', values.imageFile);
    }
    return formData;
};
