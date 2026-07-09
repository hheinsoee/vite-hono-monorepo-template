import { pgEnum } from 'drizzle-orm/pg-core'

export const itemStatusEnum = pgEnum('item_status', ['draft', 'published', 'archived'])

export const itemEventTypeEnum = pgEnum('item_event_type', ['view', 'click'])
