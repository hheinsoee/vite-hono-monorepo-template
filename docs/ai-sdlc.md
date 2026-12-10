# AI-Driven Development Lifecycle

This is how this repo is meant to be extended with an AI coding agent in the loop —
operational, not aspirational. The layer boundaries in `docs/architecture.md` aren't
just clean code: they're the unit of work an agent can own without stepping on another
agent's edit.

`AGENTS.md` in the repo root is the short, enforceable subset of this document —
assistants load it automatically, so rules that must hold on every change belong
there, and the reasoning behind them belongs here.

`docs/spec-driven-development.md` expands the **Intent → Spec** step: what a spec must
contain before generation starts, and how review is run against it.

## The loop

```mermaid
flowchart LR
  Intent[intent] --> Spec[spec]
  Spec --> Plan[plan]
  Plan --> Context[context pack]
  Context --> Generate[generate]
  Generate --> Verify[verify]
  Verify --> Review[review]
  Review --> Integrate[integrate]
  Integrate --> Document[document]
  Verify -. fails .-> Generate
  Review -. changes requested .-> Generate
```

- **Intent** — one sentence from a human: "add a `Note` resource with a `pinned` flag".
- **Spec** — the observable contract: new HTTP endpoints, request/response shapes,
  error codes. Written down before any code, in the shape of `docs/api.md`.
- **Plan** — the ordered file list from `docs/adding-a-resource.md`, applied to the new
  resource name.
- **Context pack** — the minimum set of existing files the agent must read before
  writing anything (see below, per change type).
- **Generate** — the agent writes the files from the plan, one layer at a time.
- **Verify** — automated gates (next section). Failing verification sends the change
  back to Generate, not to a human.
- **Review** — a human or reviewer-agent reads the diff against the checklist below.
- **Integrate** — merge; one owner resolves any overlap between parallel slices.
- **Document** — update `docs/api.md`/`docs/architecture.md` if the contract changed.

## What a task brief must contain

- **Target**: exact file paths to create and touch, in order (copy the numbered list
  from `docs/adding-a-resource.md`).
- **Contract**: the request/response shapes and error codes the change must produce —
  copied from, or added to, `docs/api.md`.
- **Non-goals**: what this change must *not* touch (e.g. "do not change `@template/ui`").
- **Acceptance**: an observable check — a curl command, a typecheck, a page that
  renders a list.

A brief without a file list and a contract invites an agent to invent both.

## Slicing work across parallel agents

The layer boundaries in `docs/architecture.md` are the seams:

- One agent per **layer**, not per feature, when two features land at once: one agent
  owns everything under `packages/core/src/domain` + `application` for both resources,
  a second owns `packages/db`, a third owns `apps/api`. They share only the port
  interfaces (`ItemRepository`-shaped contracts), agreed before generation starts.
- One agent per **resource**, not per layer, when the resources are independent (e.g.
  `Note` and `Tag` added in the same session): each agent does the full vertical slice
  from `docs/adding-a-resource.md` for its own resource, because steps 1–15 for `Note`
  touch no file that steps 1–15 for `Tag` touch, except two shared integration points —
  `apps/api/src/container.ts`'s `useCases` object and `apps/api/src/app.ts`'s route
  table — which must be a single agent's job or a single hand-off at the end, never two
  agents editing the same object concurrently.
- `packages/core/src/domain/index.ts` and `application/index.ts` (barrel exports) are
  the same kind of shared file: appending an export line is safe to split across
  agents only if they append to different ends of the same PUT, or if one agent owns
  the barrel and applies both lines.

## Context pack per change type

| change type | must read before generating |
|---|---|
| domain | the existing entity file as a template (e.g. `item.ts`), `domain/shared/errors.ts` for which error type to throw |
| application | the port interfaces in `application/ports/*.ts`, `use-case.ts` for the `UseCase<Input, Output>`/`Caller` shapes, `dto.ts` for the DTO convention |
| infrastructure | the schema file it extends (`schema/app.ts`), an existing repository (`item-repository.ts`) for the whitelisted-sort-column pattern, `unit-of-work.ts` for `buildRepositories` |
| presentation | `http/schemas.ts` for the Zod convention, an existing route (`routes/items.ts`) for the thin-edge shape, `container.ts` for how use cases get wired, `app.ts` for how routes get mounted |
| UI (panel) | `apps/admin/src/lib/api.ts` for `apiFetch`/`ApiError`, an existing hook pair (`hooks/use-items.ts`/`use-item.ts`) for the TanStack Query convention, `@template/ui`'s exported components (never hand-roll a primitive it already has) |

## Mandatory verification gates

In order, none skippable:

1. `pnpm typecheck` — every workspace, strict TS, `noUnusedLocals`,
   `noUncheckedIndexedAccess`. Catches layering mistakes that compile against the wrong
   type (e.g. a use case importing a Drizzle row type).
2. `pnpm build` — packages, then apps; catches ESM/`verbatimModuleSyntax` import
   mistakes that `typecheck` alone sometimes misses.
3. `docker compose up --build` smoke test — migrate + seed must succeed, `GET /health`
   must return `200`, and the new endpoint must return the documented shape against a
   real Postgres/MinIO, not a mock.
4. Manual acceptance — the one check from the task brief's **Acceptance** line, run by
   a human, against the running stack.

## Review checklist (layering violations)

- [ ] Does any file under `packages/core/src/domain` or `application` import from
      `@template/db`, `@template/storage`, `hono`, or `drizzle-orm`? (Should never
      happen — `@template/core`'s `package.json` has no such dependency, so this
      would also fail `typecheck`/`build`.)
- [ ] Does a use case (`application/use-cases/**`) contain SQL, an HTTP status code, or
      a Zod schema? It should only call ports and throw `DomainError` subclasses.
- [ ] Does a route (`apps/api/src/routes/*.ts`) contain a business rule — an `if`
      that isn't "which use case to call" or "which field to read from the request"?
      Rules belong in the entity or the use case.
- [ ] Does an entity (`domain/**/*.ts`) import a port (`application/ports/*.ts`) or
      anything from `@template/db`/`@template/storage`? The domain must not know ports
      exist.
- [ ] Is the new repository's sort column whitelisted (`SORTABLE`-style map), not
      interpolated from the request?
- [ ] Is every new mutation scoped to `caller.userId` (ownership check), matching
      `get-item.ts`/`update-item.ts`/`delete-item.ts`?
- [ ] Is anything importing `@template/shared`? That package doesn't exist — DTOs live
      in `packages/core/src/application/dto.ts`.

## Prompt patterns

- **Good**: "Add a `Note` resource identical in shape to `Item`
  (`packages/core/src/domain/item/item.ts`) but with a `pinned: boolean` field instead
  of `archived`. Follow `docs/adding-a-resource.md` step by step; stop after step 12
  (no panel UI yet)." — bounded scope, named template, explicit stopping point.
- **Bad**: "Add notes to the app." — no file list, no contract, invites the agent to
  invent a schema, a route shape, and a UI it was never asked for.
- **Good**: "In `apps/api/src/http/schemas.ts`, add `updateNoteBody` matching
  `updateItemBody`'s shape (all fields optional) but with `pinned` instead of
  `archived`." — single file, named sibling to copy.

## Failure modes and mitigations

| failure mode | mitigation |
|---|---|
| hallucinated APIs (agent invents an endpoint or field `docs/api.md` doesn't have) | task brief must quote the exact contract from `docs/api.md`; review checks the diff against that quote, not against the agent's description of it |
| scope creep (agent "also" adds pagination defaults, a cache, a retry) | task brief names non-goals explicitly; review rejects any file not in the brief's target list |
| duplicated conventions (agent reinvents pagination instead of reusing `normalisePage`) | context pack for the change type (above) is mandatory reading before generation, not optional |
| stale context (agent reads an old copy of a file after a sibling agent edited it) | one owner per shared integration file (`container.ts`, `app.ts`, barrel `index.ts`); re-read immediately before editing a file another agent may have touched |

## Templates

### Task brief

```
# Target
<ordered file list to create/touch>

# Contract
<request/response shapes + error codes, or "no HTTP contract change">

# Non-goals
<what must not change>

# Acceptance
<one observable check: curl command / typecheck / rendered page>
```

### Review checklist

```
- [ ] No domain/application import of @template/db, @template/storage, hono, drizzle-orm
- [ ] No business rule in a route handler
- [ ] No SQL/HTTP/Zod inside a use case
- [ ] Mutations check caller.userId ownership
- [ ] Sort/filter columns whitelisted, not interpolated
- [ ] pnpm typecheck && pnpm build pass
- [ ] docker compose up --build smoke test passes
```
