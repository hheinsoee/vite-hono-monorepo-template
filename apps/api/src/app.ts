import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import type { ApiConfig } from './config.js';
import type { Container } from './container.js';
import { toErrorResponse } from './http/errors.js';
import type { AppEnv } from './http/types.js';
import { items } from './routes/items.js';
import { session } from './routes/session.js';

/** Presentation layer only: wiring, the auth edge, validation and error mapping. */
export function createApp(container: Container, config: ApiConfig) {
  const app = new Hono<AppEnv>();

  app.use(logger());
  app.use(
    '*',
    cors({
      origin: config.auth.trustedOrigins,
      credentials: true,
      allowHeaders: ['Content-Type'],
      allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    }),
  );
  app.use('*', async (c, next) => {
    c.set('container', container);
    await next();
  });

  app.onError(toErrorResponse);
  app.get('/health', (c) => c.json({ ok: true, service: 'api' }));
  app.on(['POST', 'GET'], '/api/auth/*', (c) => container.auth.handler(c.req.raw));

  app.route('/v1', session);
  app.route('/v1/items', items);

  return app;
}
