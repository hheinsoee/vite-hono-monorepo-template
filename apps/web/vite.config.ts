import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // We register the SW ourselves via virtual:pwa-register in
      // src/main.tsx, and the manifest <link> lives in index.html's static
      // head — both alongside the per-route <!--app-head--> marker that
      // apps/web/server.ts injects. Auto-injection would fight that.
      injectRegister: false,
      registerType: 'autoUpdate',
      manifest: {
        name: 'Template App',
        short_name: 'Template',
        description: 'Vite SPA + Hono head-injection server starter template',
        start_url: '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#155DFC',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Deliberately excludes html: index.html is server-rendered per
        // request by server.ts (dynamic <title>/meta/JSON-LD via the
        // <!--app-head--> marker) — precaching it would let Workbox serve a
        // stale, pre-injection shell for every navigation, online or not,
        // silently killing the whole point of the head-injection server.
        globPatterns: ['**/*.{js,css,svg,png,ico}'],
        navigateFallback: null,
        runtimeCaching: [
          {
            // Page navigations (any route: server.ts serves all of them).
            // NetworkFirst: always prefer the fresh server-rendered
            // response (correct <head> per route); only fall back to the
            // last successful response when there's truly no network.
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'template-pages',
              networkTimeoutSeconds: 3,
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 },
            },
          },
          {
            // apps/api item reads — same reasoning: fresh data when
            // online, last-seen data when offline.
            urlPattern: ({ url }) => url.pathname.startsWith('/items/'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'template-items',
              networkTimeoutSeconds: 3,
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 },
            },
          },
        ],
      },
    }),
  ],
  build: {
    outDir: 'dist/client',
  },
})
