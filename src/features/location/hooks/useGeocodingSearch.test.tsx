import { act, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { makeFeature } from '@/test/fixtures/geocoding';
import { server } from '@/test/msw/server';
import { renderHookWithProviders } from '@/test/utils';
import { useGeocodingSearch } from './useGeocodingSearch';

const API = 'http://api.test';
const hub = makeFeature('Tampines Hub', 'Tampines Hub, Singapore', { lat: 1.3536, lng: 103.9447 });

describe('useGeocodingSearch', () => {
    it('debounces typing, then maps geocoder features to suggestions', async () => {
        const queries: string[] = [];
        server.use(
            http.get(`${API}/api/geocoder/forward/:query`, ({ params }) => {
                queries.push(String(params.query));
                return HttpResponse.json({ payload: [hub] });
            }),
        );
        const { result } = renderHookWithProviders(() => useGeocodingSearch());

        act(() => result.current.onChange('tam'));
        act(() => result.current.onChange('tampines'));
        expect(result.current.inputValue).toBe('tampines');

        await waitFor(
            () =>
                expect(result.current.searchResults).toEqual([
                    {
                        value: 'Tampines Hub',
                        key: hub.properties.mapbox_id,
                        full_value: 'Tampines Hub, Singapore',
                        lat: 1.3536,
                        lng: 103.9447,
                    },
                ]),
            { timeout: 3000 },
        );
        expect(queries).toEqual(['tampines']); // only the last keystroke hit the geocoder
        expect(result.current.hideSuggestion).toBe(false);
    });

    it('selecting a suggestion fills the input; clearing resets', () => {
        const { result } = renderHookWithProviders(() => useGeocodingSearch());
        const suggestion = {
            value: 'Tampines Hub',
            key: 'k',
            full_value: 'Tampines Hub, Singapore',
            lat: 1.3536,
            lng: 103.9447,
        };

        act(() => result.current.onSelect(suggestion));
        expect(result.current).toMatchObject({
            inputValue: 'Tampines Hub, Singapore',
            isSelected: true,
            selectedResult: suggestion,
        });

        act(() => result.current.clearSearch());
        expect(result.current).toMatchObject({
            inputValue: '',
            isSelected: false,
            hideSuggestion: true,
        });
    });
});
