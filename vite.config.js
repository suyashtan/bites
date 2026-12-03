import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves a project site from /<repo>/, so every asset URL needs this prefix.
const BASE = '/bites/';
const INK = '#07080c';

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    VitePWA({
      // The bundle is one precached set, so a silent update on next launch is safe for a single user.
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Bites',
        short_name: 'Bites',
        description: 'Swipe through quick learning bites from Wikipedia, with a weekly offline deck.',
        theme_color: INK,
        background_color: INK,
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App shell only. Wikipedia responses are deliberately NOT cached here: the saved weekly deck is the offline store.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallback: `${BASE}index.html`,
      },
    }),
  ],
});
