/**
 * frontend/vite.config.js
 *
 * Vite configuration for local development and building the preview app.
 * Proxies `/api` requests to the local Express backend on port 5000 so
 * frontend and backend communicate smoothly during development.
 */

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
