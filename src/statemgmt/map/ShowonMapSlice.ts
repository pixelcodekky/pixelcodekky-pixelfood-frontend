import { ShowonMap } from '@/types';
import { createSlice } from '@reduxjs/toolkit';

const initShowonMap: ShowonMap = {
    current: false,
};

const showOnMapSlice = createSlice({
    name: 'showOnMap',
    initialState: initShowonMap,
    reducers: {
        setShowonMap: (state) => ({
            ...state,
            current: !state.current,
        }),
    },
});

export default showOnMapSlice.reducer;
export const { setShowonMap } = showOnMapSlice.actions;
