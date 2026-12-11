import { z } from 'zod';

const EnvSchema = z.object({
    // Empty string = same origin. Trailing slash is stripped.
    VITE_API_BASE_URL: z.string().transform((value) => value.replace(/\/+$/, '')),
    VITE_AUTH0_DOMAIN: z.string().min(1),
    VITE_AUTH0_CLIENT_ID: z.string().min(1),
    VITE_AUTH0_CALLBACK_URL: z.string().url(),
    VITE_AUTH0_AUDIENCE: z.string().min(1),
    VITE_MAPBOX_API_KEY: z.string().min(1),
    VITE_GST_PERCENT: z.coerce.number().min(0).max(100),
    // City segment of the restaurant search endpoint
    VITE_SEARCH_CITY: z
        .string()
        .optional()
        .transform((value) => value?.trim() || 'Singapore'),
});

export type Env = {
    apiBaseUrl: string;
    auth0: { domain: string; clientId: string; callbackUrl: string; audience: string };
    mapboxToken: string;
    gstPercent: number;
    searchCity: string;
};

/** Validates raw `import.meta.env`-like values; throws one error listing every invalid var. */
export const parseEnv = (raw: Record<string, unknown>): Env => {
    const result = EnvSchema.safeParse(raw);
    if (!result.success) {
        const problems = result.error.issues
            .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
            .join('\n');
        throw new Error(`Invalid environment configuration (see .env.example):\n${problems}`);
    }
    const e = result.data;
    return {
        apiBaseUrl: e.VITE_API_BASE_URL,
        auth0: {
            domain: e.VITE_AUTH0_DOMAIN,
            clientId: e.VITE_AUTH0_CLIENT_ID,
            callbackUrl: e.VITE_AUTH0_CALLBACK_URL,
            audience: e.VITE_AUTH0_AUDIENCE,
        },
        mapboxToken: e.VITE_MAPBOX_API_KEY,
        gstPercent: e.VITE_GST_PERCENT,
        searchCity: e.VITE_SEARCH_CITY,
    };
};

/** Validated app config. Import this instead of reading `import.meta.env` directly. */
export const env: Env = parseEnv(import.meta.env);
