import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import MenuItem from './MenuItem';

const menuItem = { _id: 'm1', name: 'Chicken Rice', price: 450 };

const setup = (currentQty: number) => {
    const addquantity = vi.fn();
    const minusquantity = vi.fn();
    render(
        <MenuItem
            menuItem={menuItem}
            addquantity={addquantity}
            minusquantity={minusquantity}
            currentQty={currentQty}
        />,
    );
    // QuantityButton renders [minus, plus] icon-only buttons
    const [minusButton, plusButton] = screen.getAllByRole('button');
    return { addquantity, minusquantity, minusButton, plusButton };
};

describe('MenuItem', () => {
    it('shows the name and the price in S$ from cents', () => {
        setup(0);
        expect(screen.getByRole('heading', { name: 'Chicken Rice' })).toBeInTheDocument();
        expect(screen.getByText('S$4.50')).toBeInTheDocument();
    });

    it('adds an item with the plus button', async () => {
        const { plusButton, addquantity } = setup(0);
        await userEvent.click(plusButton);
        expect(addquantity).toHaveBeenCalledTimes(1);
    });

    it('cannot remove when quantity is 0 and shows no quantity', async () => {
        const { minusButton, minusquantity } = setup(0);
        expect(minusButton).toBeDisabled();
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
        await userEvent.click(minusButton);
        expect(minusquantity).not.toHaveBeenCalled();
    });

    it('shows the quantity and removes with the minus button', async () => {
        const { minusButton, minusquantity } = setup(2);
        expect(screen.getByRole('textbox')).toHaveValue('2');
        await userEvent.click(minusButton);
        expect(minusquantity).toHaveBeenCalledTimes(1);
    });
});
