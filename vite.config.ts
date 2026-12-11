import path from 'path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    preview: {
        host: true,
        port: 5173,
    },
    server: {
        port: 5173,
        strictPort: true,
        host: true,
        hmr: {
            clientPort: 5173,
        },
    },
});
