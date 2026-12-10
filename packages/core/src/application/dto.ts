import type { Item } from '../domain/index.js';

/** Transport-shaped views. Entities never cross the HTTP boundary. */
export interface ItemDTO {
  id: string;
  ownerId: string;
  name: string;
  note: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export const toItemDTO = (item: Item): ItemDTO => {
  const i = item.snapshot;
  return {
    id: i.id,
    ownerId: i.ownerId,
    name: i.name,
    note: i.note,
    archived: i.archived,
    createdAt: i.createdAt.toISOString(),
    updatedAt: i.updatedAt.toISOString(),
  };
};
