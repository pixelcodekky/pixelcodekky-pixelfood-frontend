import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import type { RestaurantSearchResponse } from '../types';
import { makeRestaurant } from '@/test/fixtures/restaurant';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/utils';
import { SearchPage } from './SearchPage';

const API = 'http://api.test';
const profile = {
    value: 'Marina Bay',
    key: 'k1',
    full_value: 'Marina Bay, Singapore',
    lat: 1.2834,
    lng: 103.8607,
};

const page = (n: number, names: string[], pages = 2): RestaurantSearchResponse => ({
    data: names.map((name, i) => makeRestaurant({ _id: `p${n}-${i}`, restaurantName: name })),
    pagination: { total: 5, page: n, pages },
});

/** Every search request the page makes, as plain query objects. */
let requests: Record<string, string>[];

const renderSearch = () =>
    renderWithProviders(
        <Routes>
            <Route path="/search/:lng/:lat" element={<SearchPage />} />
            <Route path="/search/:lng/:lat/map" element={<h1>Map view</h1>} />
        </Routes>,
        { route: '/search/103.8607/1.2834', preloadedState: { profile } },
    );

describe('SearchPage', () => {
    beforeEach(() => {
        requests = [];
        server.use(
            http.get(`${API}/api/restaurant/search/:city`, ({ request }) => {
                const query = Object.fromEntries(new URL(request.url).searchParams);
                requests.push(query);
                if (query.searchQuery === 'nothing') return HttpResponse.json(page(1, [], 0));
                return HttpResponse.json(
                    query.page === '2'
                        ? page(2, ['Satay Street', 'Prata Place'])
                        : page(1, ['Hawker One', 'Laksa King', 'Chicken Rice Co']),
                );
            }),
        );
    });

    it('lists restaurants near the delivery location', async () => {
        renderSearch();

        expect(await screen.findByRole('link', { name: 'Laksa King' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Hawker One' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'All Restaurants' })).toBeInTheDocument();
        expect(requests[0]).toMatchObject({ latitude: '1.2834', longitude: '103.8607', page: '1' });
    });

    it('searches by text and shows the result count', async () => {
        renderSearch();
        await screen.findByRole('link', { name: 'Laksa King' });

        await userEvent.type(
            screen.getByPlaceholderText('Search cuisines or restaurants'),
            'laksa',
        );
        await userEvent.click(screen.getByRole('button', { name: 'Search' }));

        await waitFor(() => expect(requests.at(-1)).toMatchObject({ searchQuery: 'laksa' }));
        expect(await screen.findByRole('heading', { name: '(5) Restaurants' })).toBeInTheDocument();
    });

    it('filters by cuisine', async () => {
        renderSearch();
        await screen.findByRole('link', { name: 'Laksa King' });

        await userEvent.click(screen.getByRole('checkbox', { name: 'Chinese' }));

        await waitFor(() => expect(requests.at(-1)).toMatchObject({ selectedCuisines: 'Chinese' }));
    });

    it('loads the next page', async () => {
        renderSearch();
        await screen.findByRole('link', { name: 'Laksa King' });

        await userEvent.click(screen.getByRole('link', { name: '2' }));

        expect(await screen.findByRole('link', { name: 'Satay Street' })).toBeInTheDocument();
        expect(requests.at(-1)).toMatchObject({ page: '2' });
    });

    it('shows an empty state when nothing matches', async () => {
        renderSearch();
        await screen.findByRole('link', { name: 'Laksa King' });

        await userEvent.type(
            screen.getByPlaceholderText('Search cuisines or restaurants'),
            'nothing',
        );
        await userEvent.click(screen.getByRole('button', { name: 'Search' }));

        expect(
            await screen.findByRole('heading', { name: 'No Restaurant found.' }),
        ).toBeInTheDocument();
    });

    it('opens the map view for the same location', async () => {
        renderSearch();
        await userEvent.click(screen.getByRole('button', { name: /show map/i }));
        expect(await screen.findByRole('heading', { name: 'Map view' })).toBeInTheDocument();
    });
});
