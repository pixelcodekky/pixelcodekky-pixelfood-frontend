import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isEdit: false,
};

const editLocationSlice = createSlice({
    name: 'editLocation',
    initialState,
    reducers: {
        setIsEdit: (state) => {
            state.isEdit = !state.isEdit;
        },
    },
});

export const editLocationReducer = editLocationSlice.reducer;
// Typed against any state with a `location` slice, so this module does not import the store.
export const EditLocationSelector = (state: { location: { isEdit: boolean } }) => state.location;
export const { setIsEdit } = editLocationSlice.actions;
