import { describe, expect, it } from 'vitest';
import { mapViewReducer as reducer, setMapStyle, setViewport } from './mapViewSlice';

describe('MapViewSlice', () => {
    it('starts centred on Singapore', () => {
        const state = reducer(undefined, { type: 'init' });
        expect(state.viewState).toEqual({ latitude: 1.3521, longitude: 103.8198, zoom: 16 });
        expect(state.mapStyle).toBe('mapbox://styles/mapbox/streets-v12');
    });

    it('setViewport replaces the view state but keeps the style', () => {
        const viewState = { latitude: 1.29, longitude: 103.85, zoom: 12 };
        const state = reducer(undefined, setViewport({ mapStyle: 'ignored', viewState }));
        expect(state.viewState).toEqual(viewState);
        expect(state.mapStyle).toBe('mapbox://styles/mapbox/streets-v12');
    });

    it('setMapStyle changes the style', () => {
        const state = reducer(undefined, setMapStyle('mapbox://styles/mapbox/dark-v11'));
        expect(state.mapStyle).toBe('mapbox://styles/mapbox/dark-v11');
    });
});
