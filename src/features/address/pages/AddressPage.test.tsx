import { useAuth0 } from '@auth0/auth0-react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockAuth0 } from '@/test/auth0';
import { makeAddress } from '@/test/fixtures/address';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/utils';
import AddressPage from './AddressPage';

vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));
// The map step needs WebGL (mapbox-gl); this test covers the details step.
vi.mock('../components/AddressMap', () => ({ default: () => <p>map step</p> }));

const API = 'http://api.test';

describe('AddressPage', () => {
    beforeEach(() => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
    });

    it('starts on the map step for a new address', () => {
        server.use(http.get(`${API}/api/my/address`, () => HttpResponse.json([])));
        renderWithProviders(
            <Routes>
                <Route path="/address" element={<AddressPage />} />
            </Routes>,
            { route: '/address' },
        );
        expect(screen.getByText('map step')).toBeInTheDocument();
    });

    it('edits an existing address and returns to the list right away', async () => {
        let saved: Record<string, FormDataEntryValue> | undefined;
        server.use(
            http.get(`${API}/api/my/address/a1`, () => HttpResponse.json([makeAddress()])),
            http.put(`${API}/api/my/address`, async ({ request }) => {
                saved = Object.fromEntries(await request.formData());
                return HttpResponse.json(makeAddress({ addressName: 'Office' }));
            }),
        );
        renderWithProviders(
            <Routes>
                <Route path="/address/:Id" element={<AddressPage />} />
                <Route path="/address_list" element={<h1>Address list</h1>} />
            </Routes>,
            { route: '/address/a1' },
        );

        const name = await screen.findByPlaceholderText('Home or Work');
        expect(name).toHaveValue('Home');
        await userEvent.clear(name);
        await userEvent.type(name, 'Office');
        await userEvent.click(screen.getByRole('button', { name: /update/i }));

        expect(await screen.findByRole('heading', { name: 'Address list' })).toBeInTheDocument();
        expect(saved).toMatchObject({ _id: 'a1', addressName: 'Office', lat: '1.3536' });
    });
});
