# 0002 — Storing attributes that differ per row

Status: informational · The `Item` example deliberately does **not** use this
pattern; it is recorded here because it is the first schema decision most
projects built on this template will face.

## Context

Sooner or later one table needs different fields per row: one category of thing
has `color` and `size`, another has an entirely different set of attributes.
Three shapes are available.

### One table per category

Real database types and constraints on every column. The cost is that every
read, write and seed path needs to know which table to hit, usually via a join
keyed off the category — and adding a category means a migration plus code in
every query path.

### Flat nullable columns on one table

Simplest to write and query. Degrades as categories diverge: the table becomes
mostly NULLs, and nothing stops a row from carrying attributes that make no
sense for its category.

### A single `jsonb` column

One table, no joins, no migration to add an attribute. The database no longer
enforces the structure, so the schema has to live somewhere else — a Zod schema
at the edge (`apps/api/src/http/schemas.ts`) and the entity's `create()`
invariants in `packages/core`. Uniqueness can still be enforced in the database
with an expression index over the column, e.g.:

```sql
CREATE UNIQUE INDEX item_specs_idx ON item ((specs::text), category);
```

## Guidance

Pick by how much you need database-level guarantees versus how much you want to
avoid joins and migrations:

| Need | Shape |
|---|---|
| Foreign keys, CHECK constraints, column types per attribute | one table per category |
| A handful of attributes, mostly shared | flat nullable columns |
| Many categories, attributes churn, reads must stay single-table | `jsonb` + Zod + expression index |

If you choose `jsonb`, keep the validation in the domain entity rather than only
at the HTTP edge — otherwise the seed script and any background job can write
shapes the API would have rejected.
