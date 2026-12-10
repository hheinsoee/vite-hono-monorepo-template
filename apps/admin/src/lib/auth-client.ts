import { createAuthClient } from 'better-auth/react'

/** Shares the session cookie Better Auth set on the API origin; the panel
 * never touches credentials directly. */
export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_API_URL,
  basePath: '/api/auth',
})

export const { useSession, signIn, signUp, signOut } = authClient
