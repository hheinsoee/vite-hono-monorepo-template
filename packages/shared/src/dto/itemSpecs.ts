import { z } from 'zod'

// Example of the "structured jsonb column + Zod validation" pattern used
// throughout this template: packages/db stores Item.specs as jsonb (so
// different item categories can carry different fields without sparse
// nullable columns or a table-per-category join), and this schema is the
// single source of truth for what a valid specs blob looks like. Replace the
// fields below with whatever your domain actually needs.
export const itemSpecsSchema = z
  .object({
    color: z.string().min(1).optional(),
    size: z.string().min(1).optional(),
  })
  .catchall(z.unknown())
export type ItemSpecs = z.infer<typeof itemSpecsSchema>

/** Validates a raw specs blob. Throws ZodError on mismatch. */
export function parseItemSpecs(specs: unknown): ItemSpecs {
  return itemSpecsSchema.parse(specs)
}

/** Human-readable variant string for display (e.g. "Blue · Large"). */
export function formatItemVariant(specs: unknown): string {
  const parsed = itemSpecsSchema.safeParse(specs)
  if (!parsed.success) return ''
  return [parsed.data.size, parsed.data.color].filter((v): v is string => Boolean(v)).join(' · ')
}
