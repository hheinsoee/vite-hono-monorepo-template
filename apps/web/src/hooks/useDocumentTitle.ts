import { useEffect } from 'react'

/**
 * Syncs document.title client-side. Needed for two cases the server-side
 * <head> injection in server.ts doesn't cover: SPA client-side navigation
 * (TanStack Router route changes don't trigger a new server request, so the
 * tab title would otherwise stay stuck on whatever page loaded first) and
 * offline loads (the service worker precaches the pre-injection index.html
 * shell, which has no <title> at all — see apps/web PWA setup).
 */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title
  }, [title])
}
