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
    // Default port 5173. No strictPort / hmr.clientPort pin, so `--port <n>` works for both the
    // page and hot reload (a pinned clientPort made other ports reload in a loop).
    preview: {
        host: true,
    },
    server: {
        port: 5173,
        host: true,
    },
});
