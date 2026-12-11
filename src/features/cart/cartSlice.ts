import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartItem, CartState } from './types';

const initialState: CartState = { restaurantId: null, items: [] };

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        /** +1 of an item. Adding from a different restaurant starts a new cart. */
        addItem(
            state,
            action: PayloadAction<{ restaurantId: string; item: Omit<CartItem, 'quantity'> }>,
        ) {
            const { restaurantId, item } = action.payload;
            if (state.restaurantId !== restaurantId) {
                state.restaurantId = restaurantId;
                state.items = [];
            }
            const existing = state.items.find((line) => line._id === item._id);
            if (existing) existing.quantity += 1;
            else state.items.push({ ...item, quantity: 1 });
        },
        /** −1 of an item; removes the line at 0 and empties the cart when no lines remain. */
        decrementItem(state, action: PayloadAction<string>) {
            const existing = state.items.find((line) => line._id === action.payload);
            if (!existing) return;
            existing.quantity -= 1;
            if (existing.quantity <= 0) {
                state.items = state.items.filter((line) => line._id !== action.payload);
            }
            if (state.items.length === 0) state.restaurantId = null;
        },
        removeItem(state, action: PayloadAction<string>) {
            state.items = state.items.filter((line) => line._id !== action.payload);
            if (state.items.length === 0) state.restaurantId = null;
        },
        clearCart() {
            return initialState;
        },
    },
});

export const { addItem, decrementItem, removeItem, clearCart } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;

// Selectors take any state with a `cart` slice, so this module doesn't import the store.
type WithCart = { cart: CartState };

export const selectCartRestaurantId = (state: WithCart) => state.cart.restaurantId;
export const selectCartItems = (state: WithCart) => state.cart.items;
export const selectCartItemCount = createSelector([selectCartItems], (items) =>
    items.reduce((sum, item) => sum + item.quantity, 0),
);
export const selectItemQuantity = (state: WithCart, itemId: string) =>
    state.cart.items.find((item) => item._id === itemId)?.quantity ?? 0;
