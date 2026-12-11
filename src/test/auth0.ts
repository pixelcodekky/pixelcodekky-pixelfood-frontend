import type { Auth0ContextInterface, User } from '@auth0/auth0-react';
import { vi } from 'vitest';

/**
 * Builds a `useAuth0()` return value for tests. Use with:
 *   vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));
 *   vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
 */
export const mockAuth0 = (
    overrides: Partial<Auth0ContextInterface<User>> = {},
): Auth0ContextInterface<User> =>
    ({
        isAuthenticated: false,
        isLoading: false,
        user: undefined,
        getAccessTokenSilently: vi.fn().mockResolvedValue('test-token'),
        loginWithRedirect: vi.fn(),
        logout: vi.fn(),
        ...overrides,
    }) as unknown as Auth0ContextInterface<User>;
