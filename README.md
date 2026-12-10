# vite-hono-monorepo-template

This repo is a **starter template**, not a finished product. It ships one deliberately
generic example vertical slice — an `Item` resource — through every layer (domain →
application → infrastructure → presentation → panel → public site) so you can see the
whole shape of the system end to end, then delete `Item` and replace it with your own
resource. See `docs/adding-a-resource.md` for the exact recipe.

## What you get

| layer | package | what's in it |
|---|---|---|
| domain + application | `@template/core` | `Item` aggregate, shared errors + pagination, ports (`ItemRepository`, `Repositories`, `UnitOfWork`, `Clock`, `IdGenerator`, `FileStorage`, `Logger`), one class per use case (`CreateItem`, `ListItems`, `GetItem`, `UpdateItem`, `DeleteItem`), `ItemDTO` |
| infrastructure (db) | `@template/db` | Drizzle schema (Better Auth tables + `item`), `DrizzleItemRepository`, `DrizzleUnitOfWork`, `createDatabase`, `migrate.ts`, `seed.ts` |
| infrastructure (storage) | `@template/storage` | `S3FileStorage` — pre-signed uploads against MinIO in dev, any S3-compatible bucket in production |
| presentation | `apps/api` | Hono 5 + Better Auth, `container.ts` composition root, `requireUser` middleware, Zod request schemas, `routes/items.ts`, `routes/session.ts`, domain-error → HTTP mapping |
| design system | `@template/ui` | hand-written shadcn-style components (`Button`, `Table`, `Dialog`, `ToastProvider`, …), Tailwind tokens in `styles.css` |
| panel | `apps/admin` | React 19 + Vite SPA that talks to `apps/api` as an authenticated user |
| public site | `apps/web` | Astro site |
| component gallery | `apps/showcase` | React 19 + Vite SPA, dev-only gallery for every `@template/ui` component and theme token — not deployed, never imports `apps/admin` or `apps/web` |

Stack: pnpm workspaces · TypeScript (strict, ESM) · Hono 5 · Better Auth · Drizzle ORM ·
Postgres 17 · MinIO (S3) · React 19 + Vite 8 · Astro 7 · Tailwind v4. No table/grid
library, no component kit — see `docs/architecture.md` for why.

## Workspace map

```
.
├── packages/
│   ├── core/       @template/core     — domain + application layers (no framework, no I/O)
│   ├── db/         @template/db       — Drizzle schema, repositories, unit of work, seed
│   ├── storage/    @template/storage  — S3/MinIO-backed FileStorage adapter
│   └── ui/         @template/ui       — hand-written design system, shared by admin + web + showcase
└── apps/
    ├── api/        @template/api      — Hono 5 HTTP API + Better Auth (presentation layer)
    ├── admin/      @template/admin    — example panel (authenticated SPA)
    ├── web/        @template/web      — example public site (Astro)
    └── showcase/   @template/showcase — dev-only @template/ui component/theme gallery
```

There is no `packages/shared` — DTOs (`ItemDTO`, `toItemDTO`) live in
`packages/core/src/application/dto.ts`, next to the use cases that return them, instead
of in a package every app has to agree to depend on.

`@template/core` has zero dependency on `@template/db`, `@template/storage`, or any
HTTP framework — see `docs/architecture.md` for the dependency-direction rule and a
worked request trace.

## Layering rules

1. `packages/core` (domain + application) depends on nothing outside itself — no
   `@template/db`, no `@template/storage`, no Hono, no Drizzle. It defines ports
   (`ItemRepository`, `UnitOfWork`, `Clock`, `IdGenerator`, `FileStorage`, `Logger`);
   it never implements them.
2. `packages/db` and `packages/storage` are adapters: they implement `@template/core`'s
   ports against Drizzle/Postgres and S3/MinIO respectively. They import `@template/core`,
   never the other way around.
3. `apps/api` is presentation only. `container.ts` is the single composition root that
   knows every concrete class; routes parse a request with Zod, call a use case, and
   serialise the result — no business rules in a route handler.
4. `apps/admin` and `apps/web` only talk to `apps/api` over HTTP — neither imports
   `@template/db` or touches Postgres/MinIO directly.

## Why Astro for the public site, Vite SPA for the panel

Two different front ends, two different jobs, so two different rendering models:

- **`apps/web` (Astro)** is the public, SEO-facing site — content needs to be in the
  raw HTML response for crawlers and link-unfurlers, and most of the page is static or
  changes rarely. Astro's island architecture ships zero client JS by default and only
  hydrates the components that need interactivity, which is exactly the SEO/perf
  profile a marketing/storefront page wants.
- **`apps/admin` (Vite SPA)** is an authenticated, behind-a-login panel — nothing in it
  needs to be indexed, and every page is already interactive (tables, forms, dialogs).
  A client-rendered SPA with TanStack Query is the simpler model here: no server
  rendering to reason about, no hydration mismatches, just React talking to `apps/api`
  over `fetch`.

Picking one rendering model for both would either ship unnecessary client JS on the
public site or force unnecessary server-rendering machinery onto a panel that gains
nothing from it.

## Docker-first quickstart

```bash
cp .env.example .env
docker compose up --build
```

This brings up:

| service    | purpose                           | port(s)                         |
|------------|------------------------------------|----------------------------------|
| `postgres` | Postgres 17                        | `5432` (override `POSTGRES_PORT`) |
| `minio`    | S3-compatible object storage        | `9000` API, `9001` console (override `MINIO_PORT`, `MINIO_CONSOLE_PORT`) |
| `api`      | `@template/api` — Hono HTTP API    | `8787`                            |
| `admin`    | `@template/admin` — example panel  | `5173`                            |
| `web`      | `@template/web` — example site     | `4321`                            |

The `api` container runs `db:migrate` (apply the Drizzle migrations in
`packages/db/drizzle/`) then `db:seed` before starting the dev server, so a fresh
`docker compose up --build` always has a usable database.

### What the seed creates

`packages/db/src/seed.ts` is idempotent (`onConflictDoNothing`) and, for every existing
`user` row, inserts two example items: **"First item"** and **"Second item"**. A fresh
sign-up has nothing to seed against yet — sign up first, then re-run `pnpm db:seed` to
get example data for that account.

### Sign up and get access

1. Create an account: `POST /api/auth/sign-up/email` with `{name, email, password}`
   (min. 8 characters), `credentials: 'include'` so the session cookie is stored.
2. Call `GET /v1/me` to confirm — it returns `{userId, name, email}`.
3. `GET /v1/items` now returns an empty page. Run `pnpm db:seed` again to add the two
   example items to your new account, or `POST /v1/items` to create your own.

## Common commands (root `package.json`)

```bash
pnpm dev          # docker compose up
pnpm dev:build    # docker compose up --build
pnpm down         # docker compose down
pnpm logs         # docker compose logs -f

pnpm db:push      # push the schema without a migration file (inside the api container)
pnpm db:generate  # generate Drizzle migrations (local, no container)
pnpm db:migrate   # run migrations (inside the api container)
pnpm db:seed      # reseed example items (inside the api container)

pnpm build        # build packages/* then apps/*
pnpm typecheck    # tsc --noEmit across every workspace
pnpm test         # node --test across every workspace
```

Each app/package also installs and builds independently (`pnpm --filter <name> dev`);
there is no shared root build step beyond the workspace install.

## Rename this template

Before you start building, replace every trace of the example name. In the order
you'll hit them:

1. **Repo / compose name** — `name: vite-hono-monorepo-template` in `docker-compose.yml`,
   and the `name` field in root `package.json`.
2. **`@template/*` npm scope** — the `name` field in every `package.json`
   (`packages/core`, `packages/db`, `packages/storage`, `packages/ui`, `apps/api`,
   `apps/admin`, `apps/web`, `apps/showcase`) and every `workspace:*` dependency that
   points at one of them, plus every `@template/...` import across the codebase.
3. **Postgres / MinIO defaults** — `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
   in `.env.example` and `docker-compose.yml`; `S3_BUCKET` in `docker-compose.yml` and
   its fallback in `apps/api/src/config.ts`.
4. **The `Item` resource itself** — `packages/core/src/domain/item/`,
   `packages/core/src/application/use-cases/items/`, `ItemDTO`/`toItemDTO` in
   `packages/core/src/application/dto.ts`, `packages/db/src/schema/app.ts`,
   `packages/db/src/repositories/item-repository.ts`,
   `packages/db/drizzle/`'s generated migration, `packages/db/src/seed.ts`,
   `apps/api/src/routes/items.ts`, the item schemas in `apps/api/src/http/schemas.ts`,
   the `useCases` block and `/v1/items` route in `apps/api/src/container.ts` /
   `apps/api/src/app.ts`, and the matching panel module in `apps/admin`. Follow
   `docs/adding-a-resource.md` in reverse: delete `Item`, then add your resource using
   the same recipe.
5. **Auth cookie / secret** — `BETTER_AUTH_SECRET` in `.env.example` (never reuse the
   placeholder value past local development).

## Further reading

- `docs/architecture.md` — clean architecture layering, dependency direction, a worked
  request trace.
- `docs/adding-a-resource.md` — the recipe for adding a new resource modelled on `Item`.
- `docs/api.md` — full HTTP endpoint reference with `curl` examples.
- `docs/ai-sdlc.md` — the AI-driven development lifecycle this repo is meant to support.
- `AGENTS.md` — the enforceable rules AI coding agents read automatically before
  touching this repo.
- `docs/decisions/` — why Astro replaced the head-injection SSR server, and how to
  choose between per-category tables, nullable columns and a `jsonb` attribute bag.
