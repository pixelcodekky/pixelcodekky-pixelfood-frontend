import { useAuth0 } from '@auth0/auth0-react';
import { act, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockAuth0 } from '@/test/auth0';
import { makeAddress } from '@/test/fixtures/address';
import { server } from '@/test/msw/server';
import { renderHookWithProviders } from '@/test/utils';
import { useCreateAddress, useGetUserAddress, useRemoveAddress } from './useAddressApi';

vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const API = 'http://api.test';

describe('address api hooks', () => {
    beforeEach(() => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
        vi.mocked(toast.success).mockClear();
        vi.mocked(toast.error).mockClear();
    });

    it('loads the saved addresses with the access token', async () => {
        let auth: string | null = null;
        server.use(
            http.get(`${API}/api/my/address`, ({ request }) => {
                auth = request.headers.get('authorization');
                return HttpResponse.json([makeAddress()]);
            }),
        );
        const { result } = renderHookWithProviders(() => useGetUserAddress());
        await waitFor(() => expect(result.current.getAddress).toHaveLength(1));
        expect(auth).toBe('Bearer test-token');
    });

    it('loads one address by id', async () => {
        server.use(
            http.get(`${API}/api/my/address/a2`, () =>
                HttpResponse.json([makeAddress({ _id: 'a2', addressName: 'Office' })]),
            ),
        );
        const { result } = renderHookWithProviders(() => useGetUserAddress('a2'));
        await waitFor(() => expect(result.current.getAddress?.[0].addressName).toBe('Office'));
    });

    it('does not load addresses for logged-out users', () => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: false }));
        const { result } = renderHookWithProviders(() => useGetUserAddress());
        expect(result.current.isLoading).toBe(false);
        expect(result.current.getAddress).toBeUndefined();
    });

    it('deleting an address refreshes the list (query invalidation)', async () => {
        let addresses = [makeAddress({ _id: 'a1' }), makeAddress({ _id: 'a2' })];
        server.use(
            http.get(`${API}/api/my/address`, () => HttpResponse.json(addresses)),
            http.delete(`${API}/api/my/address/:id`, ({ params }) => {
                addresses = addresses.filter((a) => a._id !== params.id);
                return new HttpResponse(null, { status: 204 });
            }),
        );
        const { result } = renderHookWithProviders(() => ({
            list: useGetUserAddress(),
            remove: useRemoveAddress(),
        }));
        await waitFor(() => expect(result.current.list.getAddress).toHaveLength(2));

        act(() => result.current.remove.removeUserAddress('a1'));

        await waitFor(() => expect(result.current.list.getAddress).toHaveLength(1));
        expect(result.current.list.getAddress?.[0]._id).toBe('a2');
    });

    it('creating an address posts the form data and toasts', async () => {
        let name: FormDataEntryValue | null = null;
        server.use(
            http.post(`${API}/api/my/address`, async ({ request }) => {
                name = (await request.formData()).get('addressName');
                return HttpResponse.json(makeAddress());
            }),
        );
        const { result } = renderHookWithProviders(() => useCreateAddress());
        const form = new FormData();
        form.append('addressName', 'Home');

        act(() => result.current.createAddress(form));

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(name).toBe('Home');
        expect(toast.success).toHaveBeenCalledWith('New address has been added');
    });

    it('toasts when creating fails', async () => {
        server.use(
            http.post(`${API}/api/my/address`, () => HttpResponse.json({}, { status: 500 })),
        );
        const { result } = renderHookWithProviders(() => useCreateAddress());
        act(() => result.current.createAddress(new FormData()));
        await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Error creating address'));
    });
});
