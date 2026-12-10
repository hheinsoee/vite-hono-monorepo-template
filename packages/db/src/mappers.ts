import { Item } from '@template/core';
import type { InferSelectModel } from 'drizzle-orm';
import type { item } from './schema/index.js';

type ItemRow = InferSelectModel<typeof item>;

/** Rows in, aggregates out. The only module that knows both shapes. */
export const itemFromRow = (row: ItemRow): Item => Item.restore({ ...row });

export const itemToRow = (entity: Item): ItemRow => ({ ...entity.snapshot });
