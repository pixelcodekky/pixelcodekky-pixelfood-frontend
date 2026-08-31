import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type CartState = {
    restaurantId: string | null;
    totalItems: number;
};

const initialState: CartState = {
    restaurantId: null,
    totalItems: 0,
};

const CartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        updateCart(state, action: PayloadAction<{ restaurantId: string; totalItems: number }>) {
            state.restaurantId = action.payload.restaurantId;
            state.totalItems = action.payload.totalItems;
        },
        clearCart(state) {
            state.restaurantId = null;
            state.totalItems = 0;
        },
    },
});

export const { updateCart, clearCart } = CartSlice.actions;
export default CartSlice.reducer;
