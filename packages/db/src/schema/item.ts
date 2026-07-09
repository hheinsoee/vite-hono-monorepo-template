import { jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'
import { itemStatusEnum } from './enums.js'

// Example aggregate demonstrating the core patterns this template ships
// with: uuid PK, a jsonb "specs" column for category-varying fields
// (validated by @template/shared's parseItemSpecs, not enforced at the DB
// level), an expression-based unique index over that jsonb column, and a
// status enum. Rename/extend freely — this is a worked example, not a
// fixed schema.
export const items = pgTable(
  'items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    category: text('category').notNull(),
    name: text('name').notNull(),
    specs: jsonb('specs').$type<Record<string, unknown>>().notNull().default({}),
    status: itemStatusEnum('status').notNull().default('draft'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('items_category_name_specs_idx').on(table.category, table.name, sql`(${table.specs}::text)`),
  ],
)
