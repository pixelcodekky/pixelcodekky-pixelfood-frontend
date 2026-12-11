import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { makeFeature } from '@/test/fixtures/geocoding';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/utils';
import LocationFromUrl from './LocationFromUrl';

const API = 'http://api.test';
const tampines = { lat: 1.3536, lng: 103.9447 };
const marinaBay = {
    value: 'Marina Bay',
    key: 'mbx.marina-bay',
    full_value: 'Marina Bay, Singapore',
    lat: 1.2834,
    lng: 103.8607,
};

const renderAt = (coords: { lat: number; lng: number }, saved = marinaBay) => {
    let lookups = 0;
    server.use(
        http.get(`${API}/api/geocoder/reverse/:lat/:lng`, ({ params }) => {
            lookups++;
            // Geocoder snaps to a nearby address point: coordinates differ slightly from the URL
            return HttpResponse.json({
                payload: [
                    makeFeature('Tampines Hub', 'Tampines Hub, 1 Tampines Walk, Singapore', {
                        lat: Number(params.lat) + 0.0004,
                        lng: Number(params.lng) - 0.0003,
                    }),
                ],
            });
        }),
    );
    const view = renderWithProviders(
        <Routes>
            <Route
                path="/search/:lng/:lat"
                element={
                    <LocationFromUrl>
                        <p>search results</p>
                    </LocationFromUrl>
                }
            />
        </Routes>,
        {
            route: `/search/${coords.lng}/${coords.lat}`,
            preloadedState: { profile: saved },
        },
    );
    return { ...view, lookups: () => lookups };
};

describe('LocationFromUrl', () => {
    it('saves the URL location on a first visit (nothing saved yet)', async () => {
        const empty = { value: '', key: '', full_value: '', lat: 0, lng: 0 };
        const { store } = renderAt(tampines, empty);

        await waitFor(() =>
            expect(store.getState().profile.full_value).toBe(
                'Tampines Hub, 1 Tampines Walk, Singapore',
            ),
        );
        expect(store.getState().profile).toMatchObject(tampines);
    });

    it('replaces a stale saved location when the URL points elsewhere', async () => {
        const { store } = renderAt(tampines); // saved: Marina Bay

        await waitFor(() => expect(store.getState().profile.value).toBe('Tampines Hub'));
        // Coordinates come from the URL (not the geocoder's snapped point), so URL and saved agree
        expect(store.getState().profile).toMatchObject({ lat: 1.3536, lng: 103.9447 });
    });

    it('does nothing when the URL matches the saved location', async () => {
        const { store, lookups } = renderAt({ lat: marinaBay.lat, lng: marinaBay.lng });

        expect(screen.getByText('search results')).toBeInTheDocument();
        await new Promise((r) => setTimeout(r, 50));
        expect(lookups()).toBe(0);
        expect(store.getState().profile).toEqual(marinaBay);
    });
});
