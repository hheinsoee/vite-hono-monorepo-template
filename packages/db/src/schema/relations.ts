import { relations } from 'drizzle-orm'
import { items } from './item.js'
import { itemEvents } from './itemEvent.js'

export const itemsRelations = relations(items, ({ many }) => ({
  events: many(itemEvents),
}))

export const itemEventsRelations = relations(itemEvents, ({ one }) => ({
  item: one(items, {
    fields: [itemEvents.itemId],
    references: [items.id],
  }),
}))
