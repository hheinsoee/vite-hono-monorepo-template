import { Hono } from 'hono'
import { getDb } from '@template/db'
import { itemRepo } from '@template/core/repositories'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const itemsRoute = new Hono().get('/:id', async (c) => {
  const id = c.req.param('id')

  // Route validates input before it ever reaches the repo/DB (see
  // layered-architecture skill) — a malformed id is a 404, not a raw
  // Postgres uuid-cast error leaking a stack trace to the client.
  if (!UUID_RE.test(id)) {
    return c.json({ error: 'Item not found' }, 404)
  }

  const db = getDb()
  const item = await itemRepo.findById(db, id)

  if (!item) {
    return c.json({ error: 'Item not found' }, 404)
  }

  return c.json(item)
})
