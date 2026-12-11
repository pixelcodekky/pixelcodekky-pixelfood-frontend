import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeRestaurant } from '@/test/fixtures/restaurant';
import { renderWithProviders } from '@/test/utils';
import ManageRestaurantForm from './ManageRestaurantForm';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const restaurant = makeRestaurant({
    imageUrl: 'https://img.test/r1.png',
    deliveryPrice: 480,
    cuisines: ['Chinese'],
    menuItems: [
        { _id: 'm1', name: 'Chicken Rice', price: 2289 },
        { _id: 'm2', name: 'Laksa', price: 450 },
    ],
});

const setup = (r = restaurant) => {
    const onSave = vi.fn();
    renderWithProviders(<ManageRestaurantForm restaurant={r} onSave={onSave} isLoading={false} />);
    return { onSave, sent: () => onSave.mock.calls[0][0] as FormData };
};

describe('ManageRestaurantForm', () => {
    it('editing and saving without changes keeps every price exactly', async () => {
        const { onSave, sent } = setup();

        expect(await screen.findByDisplayValue('22.89')).toBeInTheDocument();
        expect(screen.getByDisplayValue('4.8')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Submit' }));

        await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
        expect(sent().get('deliveryPrice')).toBe('480');
        expect(sent().get('menuItems[0][price]')).toBe('2289');
        expect(sent().get('menuItems[1][price]')).toBe('450');
    });

    it('adds and removes menu items with the buttons', async () => {
        const { onSave, sent } = setup();
        await screen.findByDisplayValue('Laksa');

        await userEvent.click(screen.getByRole('button', { name: 'Remove menu item 1' }));
        expect(screen.queryByDisplayValue('Chicken Rice')).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole('button', { name: 'Add menu item' }));
        const names = screen.getAllByPlaceholderText('Fried Rice');
        const prices = screen.getAllByPlaceholderText('5.5');
        await userEvent.type(names[names.length - 1], 'Satay');
        await userEvent.clear(prices[prices.length - 1]);
        await userEvent.type(prices[prices.length - 1], '12.5');
        await userEvent.click(screen.getByRole('button', { name: 'Submit' }));

        await waitFor(() => expect(onSave).toHaveBeenCalled());
        expect(sent().get('menuItems[0][name]')).toBe('Laksa');
        expect(sent().get('menuItems[1][name]')).toBe('Satay');
        expect(sent().get('menuItems[1][price]')).toBe('1250');
        expect(sent().has('menuItems[2][name]')).toBe(false);
    });

    it('requires at least one cuisine', async () => {
        const { onSave } = setup(makeRestaurant({ ...restaurant, cuisines: [] }));
        await screen.findByDisplayValue('Laksa');

        await userEvent.click(screen.getByRole('button', { name: 'Submit' }));

        expect(await screen.findByText('Please select at least one item')).toBeInTheDocument();
        expect(onSave).not.toHaveBeenCalled();
    });
});
