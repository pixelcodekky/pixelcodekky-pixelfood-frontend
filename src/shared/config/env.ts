// Hand-written (not zod) on purpose: this module runs at startup, and keeping zod out of it keeps
// ~54 KB of zod out of the main bundle (zod still validates forms, which load lazily).

export type Env = {
    apiBaseUrl: string;
    auth0: { domain: string; clientId: string; callbackUrl: string; audience: string };
    mapboxToken: string;
    gstPercent: number;
    searchCity: string;
};

type Raw = Record<string, unknown>;

const isUrl = (value: string) => {
    try {
        new URL(value);
        return true;
    } catch {
        return false;
    }
};

/** Validates raw `import.meta.env`-like values; throws one error listing every invalid var. */
export const parseEnv = (raw: Raw): Env => {
    const problems: string[] = [];
    const str = (key: string, { required = true, url = false } = {}): string => {
        const value = raw[key];
        if (typeof value !== 'string') {
            problems.push(`${key}: Required`);
            return '';
        }
        if (required && value.length === 0) problems.push(`${key}: Required`);
        else if (url && !isUrl(value)) problems.push(`${key}: Invalid url`);
        return value;
    };

    // Empty string = same origin. Trailing slash is stripped.
    const apiBaseUrl = str('VITE_API_BASE_URL', { required: false }).replace(/\/+$/, '');
    const domain = str('VITE_AUTH0_DOMAIN');
    const clientId = str('VITE_AUTH0_CLIENT_ID');
    const callbackUrl = str('VITE_AUTH0_CALLBACK_URL', { url: true });
    const audience = str('VITE_AUTH0_AUDIENCE');
    const mapboxToken = str('VITE_MAPBOX_API_KEY');

    const gstPercent = Number(raw.VITE_GST_PERCENT);
    if (
        raw.VITE_GST_PERCENT === undefined ||
        raw.VITE_GST_PERCENT === '' ||
        Number.isNaN(gstPercent)
    ) {
        problems.push('VITE_GST_PERCENT: Expected a number');
    } else if (gstPercent < 0 || gstPercent > 100) {
        problems.push('VITE_GST_PERCENT: Must be between 0 and 100');
    }

    // City segment of the restaurant search endpoint (optional, blank-safe)
    const city = raw.VITE_SEARCH_CITY;
    const searchCity = (typeof city === 'string' && city.trim()) || 'Singapore';

    if (problems.length > 0) {
        throw new Error(
            `Invalid environment configuration (see .env.example):\n${problems.map((p) => `  - ${p}`).join('\n')}`,
        );
    }
    return {
        apiBaseUrl,
        auth0: { domain, clientId, callbackUrl, audience },
        mapboxToken,
        gstPercent,
        searchCity,
    };
};

/** Validated app config. Import this instead of reading `import.meta.env` directly. */
export const env: Env = parseEnv(import.meta.env);
