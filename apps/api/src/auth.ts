import type { Database } from '@template/db';
import { schema } from '@template/db';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import type { ApiConfig } from './config.js';

export type Auth = ReturnType<typeof createAuth>;

/** Better Auth owns sessions and credentials; the domain never sees them. */
export const createAuth = (db: Database, config: ApiConfig) =>
  betterAuth({
    database: drizzleAdapter(db, { provider: 'pg', schema, usePlural: false }),
    secret: config.auth.secret,
    baseURL: config.auth.baseUrl,
    basePath: '/api/auth',
    trustedOrigins: config.auth.trustedOrigins,
    emailAndPassword: { enabled: true, autoSignIn: true, minPasswordLength: 8 },
    session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
    advanced: { defaultCookieAttributes: { sameSite: 'lax' } },
  });
