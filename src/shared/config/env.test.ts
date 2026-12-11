import { describe, expect, it } from 'vitest';
import { parseEnv } from './env';

const valid = {
    VITE_API_BASE_URL: 'http://localhost:7000/',
    VITE_AUTH0_DOMAIN: 'tenant.auth0.com',
    VITE_AUTH0_CLIENT_ID: 'client',
    VITE_AUTH0_CALLBACK_URL: 'http://localhost:5173',
    VITE_AUTH0_AUDIENCE: 'api',
    VITE_MAPBOX_API_KEY: 'pk.test',
    VITE_GST_PERCENT: '9',
};

describe('parseEnv', () => {
    it('maps valid vars to typed config', () => {
        expect(parseEnv(valid)).toEqual({
            apiBaseUrl: 'http://localhost:7000',
            auth0: {
                domain: 'tenant.auth0.com',
                clientId: 'client',
                callbackUrl: 'http://localhost:5173',
                audience: 'api',
            },
            mapboxToken: 'pk.test',
            gstPercent: 9,
            searchCity: 'Singapore',
        });
    });

    it('defaults the search city to Singapore when unset or blank', () => {
        expect(parseEnv(valid).searchCity).toBe('Singapore');
        expect(parseEnv({ ...valid, VITE_SEARCH_CITY: '  ' }).searchCity).toBe('Singapore');
        expect(parseEnv({ ...valid, VITE_SEARCH_CITY: 'Kuala Lumpur' }).searchCity).toBe(
            'Kuala Lumpur',
        );
    });

    it('allows an empty API base URL (same origin)', () => {
        expect(parseEnv({ ...valid, VITE_API_BASE_URL: '' }).apiBaseUrl).toBe('');
    });

    it('names every missing or invalid var in one error', () => {
        const { VITE_MAPBOX_API_KEY: _omit, ...missingMapbox } = valid;
        void _omit;
        expect(() =>
            parseEnv({
                ...missingMapbox,
                VITE_GST_PERCENT: 'abc',
                VITE_AUTH0_CALLBACK_URL: 'nope',
            }),
        ).toThrowError(
            /VITE_MAPBOX_API_KEY[\s\S]*VITE_GST_PERCENT|VITE_GST_PERCENT[\s\S]*VITE_MAPBOX_API_KEY/,
        );
    });

    it('rejects a GST percent outside 0-100', () => {
        expect(() => parseEnv({ ...valid, VITE_GST_PERCENT: '150' })).toThrowError(
            /VITE_GST_PERCENT/,
        );
    });
});

describe('parseEnv edge cases', () => {
    it('requires the API base URL to be present (it may be empty)', () => {
        const { VITE_API_BASE_URL: _omit, ...rest } = {
            VITE_API_BASE_URL: '',
            VITE_AUTH0_DOMAIN: 'tenant.auth0.com',
            VITE_AUTH0_CLIENT_ID: 'client',
            VITE_AUTH0_CALLBACK_URL: 'http://localhost:5173',
            VITE_AUTH0_AUDIENCE: 'api',
            VITE_MAPBOX_API_KEY: 'pk.test',
            VITE_GST_PERCENT: '9',
        };
        void _omit;
        expect(() => parseEnv(rest)).toThrowError(/VITE_API_BASE_URL: Required/);
    });

    it('rejects a missing GST percent and a non-URL callback', () => {
        expect(() =>
            parseEnv({
                VITE_API_BASE_URL: '',
                VITE_AUTH0_DOMAIN: 'd',
                VITE_AUTH0_CLIENT_ID: 'c',
                VITE_AUTH0_CALLBACK_URL: 'not a url',
                VITE_AUTH0_AUDIENCE: 'a',
                VITE_MAPBOX_API_KEY: 'k',
            }),
        ).toThrowError(
            /VITE_AUTH0_CALLBACK_URL: Invalid url[\s\S]*VITE_GST_PERCENT: Expected a number/,
        );
    });
});
