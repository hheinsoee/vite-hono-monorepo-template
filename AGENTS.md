# Working rules for AI coding agents

This file is read automatically by Claude Code, Cursor, Copilot Workspace and
similar tools. It is the short, enforceable version of `docs/ai-sdlc.md`; read
that document for the full lifecycle, task-brief format and review checklist.

## What this repo is

A pnpm-workspace starter template. One example aggregate, `Item`, exists purely
to demonstrate every layer end to end. Treat it as the reference shape when you
add a resource, and read `docs/adding-a-resource.md` before you start.

```
apps/api        Hono — presentation only
apps/admin      Vite + React — authenticated panel
apps/web        Astro — public site
apps/showcase   Vite + React — @template/ui gallery
packages/core   domain + application (ports, use cases) — zero infrastructure imports
packages/db     Drizzle adapters implementing core's ports
packages/storage S3/MinIO adapter implementing core's FileStorage port
packages/ui     hand-written component library
```

## Layering rules — violations are rejected in review

1. `packages/core` imports **nothing** from `@template/db`, `@template/storage`,
   Hono, Drizzle, or any HTTP type. It declares ports; others implement them.
2. Domain entities (`packages/core/src/domain`) import nothing but their own
   shared errors. Invariants live in `create()` and behaviour methods, never in
   a use case and never in a route.
3. Use cases are one class per file with a single `execute(input, caller)`. New
   behaviour is a new class, not a new branch in an existing one.
4. Repositories (`packages/db/src/repositories`) contain no business rules — no
   decisions, no side effects beyond persistence.
5. Routes (`apps/api/src/routes`) parse with Zod, call one use case, serialise.
   No `db.` access, no conditionals that encode policy.
6. Errors: throw `DomainError` subclasses. Only `apps/api/src/http/errors.ts`
   maps them to status codes. Routes never build error responses by hand.
7. Frontends talk HTTP only. `apps/admin` and `apps/web` never import
   `@template/db`.
8. Nothing imports `@template/shared` — that package does not exist. DTO types
   come from `@template/core`; request schemas live beside the routes.

## Before you finish

Run these from the repo root and paste the results in your summary:

```bash
pnpm typecheck                  # every workspace package
pnpm --filter @template/admin build
docker compose up --build       # the real smoke test: api + admin + web + postgres + minio
```

A change is not done because it compiles. Exercise the path you changed — call
the endpoint, click the screen — and say what you observed.

## Conventions

- TypeScript strict, ESM, `import type` for type-only imports.
- Money and other exact quantities: integers, never floats.
- Comments explain **why** a seam exists, never what the line does.
- No TODOs, stubs, placeholder screens or `throw new Error('Not implemented')`
  in committed code. If you cannot finish something, say so in your summary.
- Do not add dependencies without saying why in the summary. There is no
  component kit here on purpose — `packages/ui` is hand-written.

## Scope discipline

Do only what was asked. No opportunistic refactors, no extra tests, no new
documentation files unless requested. If the request is ambiguous, ask before
assuming — a wrong assumption costs more than a question.
