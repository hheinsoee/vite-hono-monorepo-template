import { Hono } from 'hono';
import { requireUser } from '../http/middleware.js';
import { uploadTicketBody } from '../http/schemas.js';
import type { AppEnv } from '../http/types.js';

/** Session-scoped endpoints the panel needs to boot, plus the pre-signed upload
 * ticket that lets the browser PUT straight to MinIO/S3. */
export const session = new Hono<AppEnv>()
  .get('/me', requireUser, async (c) => {
    const user = await c.get('container').auth.api.getSession({ headers: c.req.raw.headers });
    return c.json({ userId: c.get('caller').userId, name: user?.user.name, email: user?.user.email });
  })
  .post('/uploads', requireUser, async (c) => {
    const body = uploadTicketBody.parse(await c.req.json());
    const storage = c.get('container').storage;
    const ext = (body.extension ?? body.contentType.split('/')[1] ?? 'bin').replace(/[^a-z0-9]/gi, '');
    const key = `users/${c.get('caller').userId}/${crypto.randomUUID()}.${ext}`;
    const stored = await storage.createUploadUrl({ key, contentType: body.contentType });
    return c.json({ key, uploadUrl: stored.url, publicUrl: storage.publicUrl(key) }, 201);
  });
