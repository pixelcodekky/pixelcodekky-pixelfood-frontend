import { describe, expect, it } from 'vitest';
import { makeRestaurant } from '@/test/fixtures/restaurant';
import { centsToDollars, dollarsToCents, toFormData, toFormValues } from './restaurantForm';

describe('price conversion', () => {
    it.each([
        [2289, 22.89],
        [480, 4.8],
        [450, 4.5],
        [5, 0.05],
    ])('%i cents ↔ %d dollars round-trips unchanged', (cents, dollars) => {
        expect(centsToDollars(cents)).toBe(dollars);
        expect(dollarsToCents(centsToDollars(cents))).toBe(cents);
    });

    it('rounds away float noise when converting to cents', () => {
        expect(4.35 * 100).not.toBe(435); // 434.99999999999994
        expect(dollarsToCents(4.35)).toBe(435);
    });
});

describe('restaurant form values', () => {
    const restaurant = makeRestaurant({
        deliveryPrice: 480,
        menuItems: [
            { _id: 'm1', name: 'Chicken Rice', price: 2289 },
            { _id: 'm2', name: 'Laksa', price: 450 },
        ],
        cuisines: ['Chinese', 'Malay'],
    });

    it('loads prices in dollars with their cents (regression: used to round to whole dollars)', () => {
        const values = toFormValues(restaurant);
        expect(values.deliveryPrice).toBe(4.8);
        expect(values.menuItems.map((m) => m.price)).toEqual([22.89, 4.5]);
    });

    it('saving unchanged values sends the original cents', () => {
        const form = toFormData(toFormValues(restaurant));
        expect(form.get('deliveryPrice')).toBe('480');
        expect(form.get('menuItems[0][price]')).toBe('2289');
        expect(form.get('menuItems[1][price]')).toBe('450');
    });

    it('builds the multipart body the backend expects', () => {
        const image = new File(['x'], 'logo.png', { type: 'image/png' });
        const form = toFormData({ ...toFormValues(restaurant), imageFile: image });
        expect(
            Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === 'string')),
        ).toMatchObject({
            restaurantName: 'Test Kitchen',
            city: 'Singapore',
            country: 'Singapore',
            estimatedDeliveryTime: '30',
            'cuisines[0]': 'Chinese',
            'cuisines[1]': 'Malay',
            'menuItems[0][name]': 'Chicken Rice',
            'menuItems[1][name]': 'Laksa',
        });
        expect(form.get('imageFile')).toBeInstanceOf(File);
    });

    it('omits the image when none was chosen', () => {
        expect(toFormData(toFormValues(restaurant)).has('imageFile')).toBe(false);
    });
});
