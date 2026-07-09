// Domain-level type aliases. These mirror — but do not import —
// @template/db's Drizzle tables, so domain stays dependency-free. Once
// packages/db/src/schema is extended, prefer `typeof table.$inferSelect`
// there and re-export/narrow here.

export const ITEM_STATUSES = ['draft', 'published', 'archived'] as const
export type ItemStatus = (typeof ITEM_STATUSES)[number]

export const ITEM_EVENT_TYPES = ['view', 'click'] as const
export type ItemEventType = (typeof ITEM_EVENT_TYPES)[number]
