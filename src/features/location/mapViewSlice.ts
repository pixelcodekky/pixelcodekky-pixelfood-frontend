import type { ViewMapState } from './types';

import { PayloadAction, createSlice } from '@reduxjs/toolkit';

const initialState: ViewMapState = {
    mapStyle: 'mapbox://styles/mapbox/streets-v12',
    viewState: {
        latitude: 1.3521,
        longitude: 103.8198,
        zoom: 16,
    },
};

const mapViewSlice = createSlice({
    name: 'map',
    initialState,
    reducers: {
        setViewport: (state, action: PayloadAction<ViewMapState>) => {
            state.viewState = action.payload.viewState;
        },
        setMapStyle: (state, action: PayloadAction<string>) => {
            state.mapStyle = action.payload;
        },
    },
});

export const mapViewReducer = mapViewSlice.reducer;
// Typed against any state with a `map` slice, so this module does not import the store.
export const MapViewSelector = (state: { map: ViewMapState }) => state.map;
export const { setViewport, setMapStyle } = mapViewSlice.actions;
