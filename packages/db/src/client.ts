import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema/index.js'

let pool: Pool | undefined

/**
 * Lazily-created singleton Postgres pool + Drizzle client.
 * Import { getDb } from '@template/db' — never instantiate Pool/drizzle() elsewhere.
 */
export function getDb(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error('DATABASE_URL is required to connect to Postgres.')
  }
  pool ??= new Pool({ connectionString })
  return drizzle(pool, { schema })
}

export type Database = ReturnType<typeof getDb>
