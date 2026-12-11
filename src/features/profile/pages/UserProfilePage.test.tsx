import { useAuth0 } from '@auth0/auth0-react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockAuth0 } from '@/test/auth0';
import { makeUser } from '@/test/fixtures/user';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/utils';
import { UserProfilePage } from './UserProfilePage';

vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));

describe('UserProfilePage', () => {
    let saved: Record<string, unknown> | undefined;

    beforeEach(() => {
        vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
        saved = undefined;
        server.use(
            http.get('http://api.test/api/my/user', () => HttpResponse.json(makeUser())),
            http.put('http://api.test/api/my/user', async ({ request }) => {
                saved = (await request.json()) as Record<string, unknown>;
                return HttpResponse.json({ ...makeUser(), ...saved });
            }),
        );
    });

    it('shows the current user (email read-only)', async () => {
        renderWithProviders(<UserProfilePage />);

        expect(await screen.findByLabelText('Name')).toHaveValue('Tan Ah Kow');
        expect(screen.getByLabelText('Email')).toHaveValue('ahkow@example.sg');
        expect(screen.getByLabelText('Email')).toBeDisabled();
        expect(screen.getByLabelText('Mobile Number')).toHaveValue(91234567);
    });

    it('saves edited details', async () => {
        renderWithProviders(<UserProfilePage />);
        const name = await screen.findByLabelText('Name');

        await userEvent.clear(name);
        await userEvent.type(name, 'Lim Mei Ling');
        await userEvent.click(screen.getByRole('button', { name: 'Submit' }));

        await waitFor(() =>
            expect(saved).toMatchObject({ name: 'Lim Mei Ling', countryCode: 'SG' }),
        );
    });

    it('blocks saving a non-Singapore mobile number', async () => {
        renderWithProviders(<UserProfilePage />);
        const mobile = await screen.findByLabelText('Mobile Number');

        await userEvent.clear(mobile);
        await userEvent.type(mobile, '61234567');
        await userEvent.click(screen.getByRole('button', { name: 'Submit' }));

        expect(await screen.findByText('Invalid Phone Number')).toBeInTheDocument();
        expect(saved).toBeUndefined();
    });
});
