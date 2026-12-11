import { waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { makeFeature } from '@/test/fixtures/geocoding';
import { server } from '@/test/msw/server';
import { renderHookWithProviders } from '@/test/utils';
import { useGeocodingForward, useGeocodingReverse } from './useGeocodingApi';

const API = 'http://api.test';
const hub = makeFeature('Tampines Hub', 'Tampines Hub, Singapore', { lat: 1.3536, lng: 103.9447 });

describe('geocoding hooks', () => {
    it('forward-geocodes the typed text', async () => {
        server.use(
            http.get(`${API}/api/geocoder/forward/:query`, ({ params }) =>
                HttpResponse.json({ payload: params.query === 'tampines' ? [hub] : [] }),
            ),
        );
        const { result } = renderHookWithProviders(() => useGeocodingForward('tampines'));
        await waitFor(() => expect(result.current.data?.payload).toEqual([hub]));
    });

    it('reverse-geocodes lat/lng in the order the backend expects (/reverse/:lat/:lng)', async () => {
        let path = '';
        server.use(
            http.get(`${API}/api/geocoder/reverse/:lat/:lng`, ({ request }) => {
                path = new URL(request.url).pathname;
                return HttpResponse.json({ payload: [hub] });
            }),
        );
        const { result } = renderHookWithProviders(() => useGeocodingReverse('103.9447', '1.3536'));
        await waitFor(() => expect(result.current.data?.payload).toHaveLength(1));
        expect(path).toBe('/api/geocoder/reverse/1.3536/103.9447');
    });

    it('is best-effort: a failing geocoder resolves to undefined instead of throwing', async () => {
        vi.spyOn(console, 'log').mockImplementation(() => {});
        server.use(
            http.get(`${API}/api/geocoder/forward/:query`, () =>
                HttpResponse.json({ message: 'down' }, { status: 500 }),
            ),
        );
        const { result } = renderHookWithProviders(() => useGeocodingForward('tampines'));
        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.data).toBeUndefined();
    });

    it('does not request anything for empty input', () => {
        // No handler registered: a request would fail the test
        const { result } = renderHookWithProviders(() => useGeocodingForward(''));
        expect(result.current.isLoading).toBe(false);
    });
});
