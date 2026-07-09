# vite-hono-monorepo-template

A pnpm-workspace monorepo starter: Vite SPA frontends, a Hono API, Drizzle/Postgres,
clean-architecture backend layering, a shadcn-style component library, and a
head-only SSR pattern for SEO — without the RAM/CPU cost of a full SSR framework.

Extracted from a real product build, stripped to one generic example
aggregate (`Item`) so every architectural pattern is demonstrated without any
domain-specific business logic to unwind. Replace `Item` with your own
aggregate(s) and go.

## Structure

```
├── apps/
│   ├── web/       Vite SPA + Hono head-injection server — public-facing app
│   ├── admin/     Vite + React SPA — internal/staff tool
│   ├── api/       Hono — HTTP routes
│   └── showcase/  Vite + React SPA — dev-only @template/ui component/theme gallery
├── packages/
│   ├── core/
│   │   ├── domain/          entities + errors — zero dependencies, never imports other layers
│   │   ├── repositories/    all Drizzle/DB access lives here, one per aggregate, no business logic
│   │   ├── useCases/        orchestration — never touches DB directly, never imports HTTP concepts
│   │   └── infrastructure/  external clients (search, payments, auth, etc.) — empty until you wire one
│   ├── db/        Drizzle schema + migrations (Postgres)
│   ├── ui/        shared React component library (consumed by web + admin + showcase)
│   └── shared/    zod schemas / DTOs shared across api ⇄ web ⇄ admin
```

## Layering rules

1. Routes (`apps/api`) never touch the DB directly — no `db.select()` etc. in route files.
2. Use cases never import HTTP concepts (no `Request`/`Response`/Hono context).
3. Repositories never contain business logic — no side effects beyond persistence.
4. Domain has zero dependencies — no imports from other layers.
5. `apps/web` and `apps/admin` never talk to Drizzle/Postgres directly — only through `apps/api`.
   Keeps both frontends thin and `packages/core` the single source of business rules.

## Why Vite + Hono instead of Next.js

If the only server-rendering requirement is per-route `<head>` metadata + JSON-LD
(SEO/social previews), a full SSR framework is more machinery than needed:

- **RAM/CPU**: `apps/web/server.ts` does one HTTP call + string templating per
  request — no server-side React rendering, no render-to-string cost. A single
  Node event-loop process handles many concurrent requests without the
  per-request-process memory multiplication a framework's SSR render path (or
  a process-per-request model like PHP-FPM) would incur.
- **JSON-LD only needs to be in the raw HTML response** — Google's structured-data
  parser and social link-unfurlers read `<head>` directly, they don't need the
  page body to be server-rendered too. That's the actual SEO requirement this
  pattern satisfies; it is not a general-purpose SSR replacement.
- The tradeoff: the page **body** stays client-rendered (mounted by `src/main.tsx`).
  Fine for this goal, not a substitute for full SSR if your crawlers/use case
  need complete server-rendered content.

If you need full SSR (streaming, RSC, ISR, etc.), use Next.js instead — don't
force this pattern onto that requirement.

## The `specs` jsonb pattern (`packages/db/src/schema/item.ts`)

When different rows of the same table need different fields (e.g. one
category has `color`+`size`, another has entirely different attributes),
three options exist:

- **One table per category** — real DB-level types, but every read/seed path
  needs a join keyed off category.
- **Flat nullable columns** — simplest, but sparse and doesn't scale as
  categories diverge.
- **A single `jsonb` column** (what this template uses) — one table, no
  joins; structure enforced by a Zod schema (`packages/shared/src/dto/itemSpecs.ts`)
  instead of the database. Comes with an expression-based unique index
  (`(specs::text)`) so duplicate-detection still works at the DB level.

Pick based on how much you need DB-level type/constraint guarantees vs. how
much you want to avoid multi-table joins on every query.

## Offline support (PWA)

`apps/web` ships a Workbox service worker (`vite-plugin-pwa`) with one
non-obvious constraint: **`index.html` is deliberately excluded from
precaching.** Precaching HTML would let the service worker serve the stale,
pre-injection shell for every navigation — online or not — silently
defeating the whole point of the head-injection server. Instead, page
navigations and API reads use `NetworkFirst`: always prefer the fresh
server-rendered response, fall back to the last real cached response only
when there's truly no network.

If you add write endpoints later, look at Workbox's `BackgroundSyncPlugin` —
queues failed `POST`/`PUT`/`DELETE` requests in IndexedDB and retries them
automatically on reconnect (the same pattern Twitter/Gmail/Facebook use for
offline actions). Not included here since a template has no write endpoint
to attach it to.

## Getting started

```bash
pnpm install
cp packages/db/.env.example packages/db/.env   # set DATABASE_URL
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

pnpm db:migrate
pnpm dev            # runs web, admin, api in parallel
# or: pnpm dev:web / pnpm dev:admin / pnpm dev:api individually
```

## Renaming for your project

1. Find/replace `@template/` → `@yourscope/` across every `package.json` and import.
2. Replace `items`/`Item` in `packages/db/src/schema`, `packages/core`,
   `apps/api/src/routes`, `apps/web/src/pages` with your own aggregate(s).
3. Replace the manifest name/theme color/icons in `apps/web/vite.config.ts`
   and `apps/web/public/`.
4. Update `apps/web/messages/*.json` and `apps/admin`/`apps/showcase` copy.
