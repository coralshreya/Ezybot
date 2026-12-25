/**
 * frontend/vite.embed.config.js
 *
 * Builds a single, self-contained embeddable script (`dist-embed/ezybot-widget.js`)
 * that can be dropped onto https://www.ezyknotcareers.com/ (or any site) via
 * one `<script>` tag. Styles are injected inside a Shadow DOM so EzyBot NEVER
 * clashes with EzyKnot's existing Tailwind v4 CSS.
 */

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    outDir: 'dist-embed',
    emptyOutDir: true,
    lib: {
      entry: 'src/embed.jsx',
      name: 'EzyBotWidget',
      formats: ['iife'],
      fileName: () => 'ezybot-widget.js',
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});
