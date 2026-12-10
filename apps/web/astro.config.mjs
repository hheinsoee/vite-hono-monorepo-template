import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Static marketing site: every route is prerendered. API reads happen at
// render time (build, or per request in `astro dev`) and degrade to an
// on-page notice instead of failing when the API is unreachable — see
// src/lib/api.ts.
export default defineConfig({
  server: { host: true, port: 4321 },
  vite: {
    plugins: [tailwindcss()],
  },
});
