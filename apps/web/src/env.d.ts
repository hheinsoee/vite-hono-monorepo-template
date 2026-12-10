/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Reachable only from inside the Docker network (compose service name). */
  readonly INTERNAL_API_URL?: string;
  /** Reachable from the host/browser; also used as a server-side fallback. */
  readonly PUBLIC_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
