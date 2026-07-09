import { registerSW } from 'virtual:pwa-register'

// Auto-updates the service worker in the background and reloads on the next
// navigation once a new version is ready — no user-facing "update available"
// prompt for v1. Skipped outside a real browser (e.g. Vite SSR/test envs).
if (typeof window !== 'undefined') {
  registerSW({ immediate: true })
}
