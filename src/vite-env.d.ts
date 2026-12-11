/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_API_BASE_URL: string;
    readonly VITE_AUTH0_DOMAIN: string;
    readonly VITE_AUTH0_CLIENT_ID: string;
    readonly VITE_AUTH0_CALLBACK_URL: string;
    readonly VITE_AUTH0_AUDIENCE: string;
    readonly VITE_MAPBOX_API_KEY: string;
    readonly VITE_GST_PERCENT: string;
    readonly VITE_SEARCH_CITY?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
