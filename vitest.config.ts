import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config';

export default mergeConfig(
    viteConfig,
    defineConfig({
        test: {
            environment: 'jsdom',
            setupFiles: ['src/test/setup.ts'],
            // Test-only values; real config comes from .env (never committed)
            env: {
                VITE_API_BASE_URL: 'http://api.test',
                VITE_AUTH0_DOMAIN: 'test.auth0.com',
                VITE_AUTH0_CLIENT_ID: 'test-client',
                VITE_AUTH0_CALLBACK_URL: 'http://localhost:5173',
                VITE_AUTH0_AUDIENCE: 'test-audience',
                VITE_MAPBOX_API_KEY: 'pk.test',
                VITE_GST_PERCENT: '9',
            },
            css: false,
            include: ['src/**/*.test.{ts,tsx}'],
            coverage: {
                provider: 'v8',
                include: ['src/**/*.{ts,tsx}'],
                exclude: ['src/components/ui/**', 'src/test/**', 'src/**/*.test.{ts,tsx}'],
            },
        },
    }),
);
