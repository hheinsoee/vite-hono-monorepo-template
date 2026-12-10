import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { createDatabase } from './client.js';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is required to run migrations');

const { db, close } = createDatabase(url, { max: 1 });
await migrate(db, { migrationsFolder: new URL('../drizzle', import.meta.url).pathname });
await close();
console.log('migrations applied');
