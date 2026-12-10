import { Hono } from 'hono';
import { requireUser } from '../http/middleware.js';
import { createItemBody, listItemsQuery, updateItemBody } from '../http/schemas.js';
import type { AppEnv } from '../http/types.js';

/** Thin edge: parse, delegate to a use case, serialise. No business rules here.
 * Copy this file shape for each new resource. */
export const items = new Hono<AppEnv>()
  .use(requireUser)
  .get('/', async (c) => {
    const query = listItemsQuery.parse(c.req.query());
    return c.json(await c.get('container').useCases.listItems.execute(query, c.get('caller')));
  })
  .post('/', async (c) => {
    const body = createItemBody.parse(await c.req.json());
    return c.json(await c.get('container').useCases.createItem.execute(body, c.get('caller')), 201);
  })
  .get('/:id', async (c) => {
    return c.json(await c.get('container').useCases.getItem.execute({ id: c.req.param('id') }, c.get('caller')));
  })
  .patch('/:id', async (c) => {
    const body = updateItemBody.parse(await c.req.json());
    return c.json(
      await c.get('container').useCases.updateItem.execute({ id: c.req.param('id'), ...body }, c.get('caller')),
    );
  })
  .delete('/:id', async (c) => {
    await c.get('container').useCases.deleteItem.execute({ id: c.req.param('id') }, c.get('caller'));
    return c.body(null, 204);
  });
