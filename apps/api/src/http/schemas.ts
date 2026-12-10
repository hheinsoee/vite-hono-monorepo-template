import { z } from 'zod';

/** Request validation lives at the edge; the domain re-checks its own invariants. */
export const pageQuery = z.object({
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
  sortBy: z.enum(['name', 'createdAt', 'updatedAt']).optional(),
  sortDir: z.enum(['asc', 'desc']).optional(),
  search: z.string().optional(),
});

export const listItemsQuery = pageQuery.extend({
  archived: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
});

export const createItemBody = z.object({
  name: z.string().min(2).max(120),
  note: z.string().max(2000).optional(),
});

export const updateItemBody = z.object({
  name: z.string().min(2).max(120).optional(),
  note: z.string().max(2000).optional(),
  archived: z.boolean().optional(),
});

export const uploadTicketBody = z.object({
  contentType: z.string().min(3),
  extension: z.string().max(8).optional(),
});
