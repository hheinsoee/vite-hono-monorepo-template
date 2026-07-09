import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { healthRoute } from './routes/health.js'
import { itemsRoute } from './routes/items.js'

// Routes call packages/core use cases/repositories only — never Drizzle
// directly (see layered-architecture skill, rule #1).
export const app = new Hono()
  .use('*', cors())
  .route('/health', healthRoute)
  .route('/items', itemsRoute)

export type AppType = typeof app
