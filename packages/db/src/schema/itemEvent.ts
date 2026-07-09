import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { itemEventTypeEnum } from './enums.js'
import { items } from './item.js'

// Second table showing a foreign key + relations() pattern (see relations.ts)
// — a minimal analytics-style event log keyed to an item.
export const itemEvents = pgTable('item_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  itemId: uuid('item_id')
    .notNull()
    .references(() => items.id, { onDelete: 'cascade' }),
  eventType: itemEventTypeEnum('event_type').notNull(),
  sessionId: text('session_id'), // e.g. an anon session/user id once you wire auth
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
