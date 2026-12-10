import type { Item, ItemQuery, ItemRepository, Page } from '@template/core';
import { and, asc, count, desc, eq, ilike, or } from 'drizzle-orm';
import type { Database } from '../client.js';
import { itemFromRow, itemToRow } from '../mappers.js';
import { item } from './../schema/index.js';

/** Whitelisted sort columns: the client may name a column, never inject one. */
const SORTABLE = { name: item.name, createdAt: item.createdAt, updatedAt: item.updatedAt } as const;

export class DrizzleItemRepository implements ItemRepository {
  constructor(private readonly db: Database) {}

  async findById(id: string): Promise<Item | null> {
    const [row] = await this.db.select().from(item).where(eq(item.id, id)).limit(1);
    return row ? itemFromRow(row) : null;
  }

  async search(query: ItemQuery): Promise<Page<Item>> {
    const filters = [eq(item.ownerId, query.ownerId)];
    if (query.archived !== undefined) filters.push(eq(item.archived, query.archived));
    if (query.search) {
      const term = `%${query.search}%`;
      const match = or(ilike(item.name, term), ilike(item.note, term));
      if (match) filters.push(match);
    }
    const where = and(...filters);
    const column = SORTABLE[query.sortBy as keyof typeof SORTABLE] ?? item.createdAt;

    const [rows, [totals]] = await Promise.all([
      this.db
        .select()
        .from(item)
        .where(where)
        .orderBy(query.sortDir === 'asc' ? asc(column) : desc(column))
        .limit(query.pageSize)
        .offset((query.page - 1) * query.pageSize),
      this.db.select({ value: count() }).from(item).where(where),
    ]);

    return {
      items: rows.map(itemFromRow),
      total: totals?.value ?? 0,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async save(entity: Item): Promise<void> {
    const row = itemToRow(entity);
    await this.db
      .insert(item)
      .values(row)
      .onConflictDoUpdate({
        target: item.id,
        set: { name: row.name, note: row.note, archived: row.archived, updatedAt: row.updatedAt },
      });
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(item).where(eq(item.id, id));
  }
}
