import { serve } from '@hono/node-server';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { createContainer } from './container.js';

const config = loadConfig();
const container = createContainer(config);

// Development convenience: the MinIO bucket exists before the first upload.
await container.storage.ensureBucket().catch((error: unknown) => {
  console.warn('[api] could not ensure media bucket:', (error as Error).message);
});

serve({ fetch: createApp(container, config).fetch, port: config.port }, (info) => {
  console.log(`[api] listening on http://localhost:${info.port}`);
});

const shutdown = async () => {
  await container.close();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
