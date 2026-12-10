import type { MiddlewareHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { AppEnv } from './types.js';

/** Turns the Better Auth session cookie into the `Caller` the use cases expect.
 * Authorisation itself stays in the use cases, not here. */
export const requireUser: MiddlewareHandler<AppEnv> = async (c, next) => {
  const session = await c.get('container').auth.api.getSession({ headers: c.req.raw.headers });
  if (!session?.user) throw new HTTPException(401, { message: 'Sign in to continue' });
  c.set('caller', { userId: session.user.id });
  await next();
};
