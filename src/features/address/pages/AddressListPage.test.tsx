import { useAuth0 } from '@auth0/auth0-react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UserAddress } from '../types';

import { mockAuth0 } from '@/test/auth0';
import { makeAddress } from '@/test/fixtures/address';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/utils';
import AddressListPage from './AddressListPage';

vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));

const API = 'http://api.test';

const renderList = (initial: UserAddress[]) => {
    let addresses = initial;
    server.use(
        http.get(`${API}/api/my/address`, () => HttpResponse.json(addresses)),
        http.delete(`${API}/api/my/address/:id`, ({ params }) => {
            addresses = addresses.filter((a) => a._id !== params.id);
            return new HttpResponse(null, { status: 204 });
        }),
    );
    return renderWithProviders(
        <Routes>
            <Route path="/address_list" element={<AddressListPage />} />
            <Route path="/address" element={<h1>New address</h1>} />
            <Route path="/address/:Id" element={<h1>Edit address</h1>} />
        </Routes>,
        { route: '/address_list' },
    );
};

describe('AddressListPage', () => {
    beforeEach(() => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
    });

    it('lists saved addresses with their details', async () => {
        renderList([
            makeAddress({ _id: 'a1', addressName: 'Home' }),
            makeAddress({ _id: 'a2', addressName: 'Office', deliveryInstruction: 'Reception' }),
        ]);
        expect(await screen.findByText('Office')).toBeInTheDocument();
        expect(screen.getByText('Home')).toBeInTheDocument();
        expect(screen.getByText('Note: Reception')).toBeInTheDocument();
    });

    it('shows an empty state', async () => {
        renderList([]);
        expect(await screen.findByText('No Location. Please add new')).toBeInTheDocument();
    });

    it('deletes an address and the list updates', async () => {
        renderList([
            makeAddress({ _id: 'a1', addressName: 'Home' }),
            makeAddress({ _id: 'a2', addressName: 'Office' }),
        ]);
        await userEvent.click(await screen.findByRole('button', { name: 'Remove Home' }));

        await waitFor(() =>
            expect(screen.queryByRole('button', { name: 'Remove Home' })).not.toBeInTheDocument(),
        );
        expect(screen.getByRole('button', { name: 'Remove Office' })).toBeInTheDocument();
    });

    it('links to add and edit', async () => {
        renderList([makeAddress({ _id: 'a1', addressName: 'Home' })]);
        await userEvent.click(await screen.findByRole('link', { name: 'Edit Home' }));
        expect(await screen.findByRole('heading', { name: 'Edit address' })).toBeInTheDocument();
    });

    it('add new goes to the new-address page', async () => {
        renderList([]);
        await userEvent.click(await screen.findByRole('button', { name: /add new/i }));
        expect(await screen.findByRole('heading', { name: 'New address' })).toBeInTheDocument();
    });
});
