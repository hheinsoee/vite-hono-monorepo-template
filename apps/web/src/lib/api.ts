/** Tiny server-side fetch helper against the template API. Every call
 * returns a discriminated result instead of throwing, so a page can always
 * render a notice when the API is unreachable rather than crashing the
 * render — this is a static site, so a failed fetch should never 500 it. */

export type ApiResult<T> = { ok: true; data: T } | { ok: false; message: string };

/** Prefer the in-network Docker hostname, then the public URL used by the
 * browser, then a sane local default for running outside Docker. */
const API_URL =
  import.meta.env.INTERNAL_API_URL || import.meta.env.PUBLIC_API_URL || 'http://localhost:8787';

export async function fetchApi<T>(path: string): Promise<ApiResult<T>> {
  try {
    const response = await fetch(`${API_URL}${path}`);
    if (!response.ok) {
      return { ok: false, message: `${response.status} ${response.statusText}` };
    }
    return { ok: true, data: (await response.json()) as T };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : 'unreachable' };
  }
}

export interface HealthStatus {
  ok: true;
  service: string;
}
