const API_URL = import.meta.env.VITE_API_URL

/** Carries the parsed `{error:{code,message}}` body so callers can branch on
 * `code` (e.g. redirect on 401, show a specific message on `conflict`). */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly issues?: unknown

  constructor(status: number, code: string, message: string, issues?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.issues = issues
  }
}

export type QueryValue = string | number | boolean | undefined

/** Interfaces have no implicit index signature, so callers' query types must
 * be `type` aliases (not `interface`) to stay assignable here. */
export type QueryParams = { readonly [key: string]: QueryValue }

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  query?: QueryParams
}

function buildUrl(path: string, query?: QueryParams): string {
  const url = new URL(path, API_URL)
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== '') url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

export async function apiFetch<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {}

  let body: string | undefined
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(options.body)
  }

  const response = await fetch(buildUrl(path, options.query), {
    method: options.method ?? 'GET',
    credentials: 'include',
    headers,
    body,
  })

  const text = await response.text()
  const data = text ? JSON.parse(text) : undefined

  if (!response.ok) {
    const error = data?.error ?? { code: 'unknown_error', message: response.statusText }
    throw new ApiError(response.status, error.code, error.message, error.issues)
  }

  return data as T
}
