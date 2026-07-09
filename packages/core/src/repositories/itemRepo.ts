import { eq } from 'drizzle-orm'
import { schema, type Database } from '@template/db'

// All Drizzle access for this aggregate lives here — no business logic,
// no side effects beyond persistence (see layered-architecture skill, rule #3).

export interface ItemForDisplay {
  id: string
  name: string
  category: string
  specs: Record<string, unknown>
  status: (typeof schema.items.$inferSelect)['status']
}

export const itemRepo = {
  /** Example single-row read — mirror this shape for your own aggregates. */
  async findById(db: Database, id: string): Promise<ItemForDisplay | null> {
    const [row] = await db
      .select({
        id: schema.items.id,
        name: schema.items.name,
        category: schema.items.category,
        specs: schema.items.specs,
        status: schema.items.status,
      })
      .from(schema.items)
      .where(eq(schema.items.id, id))
      .limit(1)

    return row ?? null
  },
} satisfies Record<string, unknown>

export type { Database }
