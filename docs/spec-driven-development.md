# Spec-Driven Development

The rule: **no code is generated until an observable contract exists in writing.**
`docs/ai-sdlc.md` describes the whole loop (intent → spec → plan → … → document); this
document is only about the first two steps, because that is where most wasted work in
this repo comes from — an agent inventing a schema, a route shape, and a UI nobody
asked for.

A spec here is not a design essay. It is the smallest artifact that makes the
implementation mechanical and the review objective.

## What counts as a spec

A spec is **done** when every line below can be answered without opening the code:

1. **Resource and invariants** — the entity name, its fields with types, and the rules
   that must always hold (e.g. `name` is 2–120 chars, trimmed; `pinned` defaults to
   `false`). These become `create()` and behaviour methods in
   `packages/core/src/domain/**`, never a check in a use case or a route.
2. **Operations** — one line per use case: `CreateNote`, `ListNotes`, `UpdateNote`,
   `DeleteNote`. One class per file, one `execute(input, caller)`. If an operation needs
   a branch on caller type or mode, it is two use cases, not one.
3. **HTTP contract** — method, path, request shape, success status and body, error
   codes, written in the table shape of `docs/api.md` (`validation_failed` 422,
   `not_found` 404, `conflict` 409, `forbidden` 403, no session 401).
4. **DTO** — the exact JSON the API returns, as a literal example, matching the
   convention in `packages/core/src/application/dto.ts`.
5. **Ownership and scope** — which field scopes the row (`caller.userId` in this
   template) and what happens when another user asks for it (`forbidden`).
6. **Query surface** — sortable columns, filterable fields, page size cap. Sort columns
   must be a whitelist in the repository, never interpolated from the request.
7. **Non-goals** — the layers this change must not touch (e.g. "no panel UI",
   "do not change `@template/ui`").
8. **Acceptance** — one observable check: a curl command with expected status and body,
   or a page that renders a list.

Points 3, 4 and 6 are copied *into* `docs/api.md` as part of the change, not kept in a
chat message. The spec is the diff to `docs/api.md` plus the brief below.

## Order of writing

```mermaid
flowchart TD
  Intent[one-sentence intent] --> Contract[contract in docs/api.md]
  Contract --> Brief[task brief: target / contract / non-goals / acceptance]
  Brief --> Plan[file list from docs/adding-a-resource.md]
  Plan --> Code[generate, layer by layer]
  Code --> Verify[typecheck, build, docker smoke, acceptance]
  Verify -. contract wrong .-> Contract
  Verify -. code wrong .-> Code
```

The feedback edge matters: if verification shows the contract itself is wrong, the fix
goes back to `docs/api.md` first and the code follows. Code that silently disagrees with
the published contract is the failure this process exists to prevent.

## Spec template

```
# Resource
Note — id, ownerId, title (2–120), body (≤2000), pinned (bool, default false),
createdAt, updatedAt

# Invariants
- title trimmed, non-empty after trim
- pinned toggles only via pin()/unpin()

# Operations
CreateNote, ListNotes (page, pageSize≤100, sortBy name|createdAt, search), GetNote,
UpdateNote, DeleteNote

# HTTP
| method | path | request | response | errors |
| POST | /v1/notes | { title, body? } | 201 NoteDTO | validation_failed |
| GET  | /v1/notes | query: page?, pageSize?, sortBy?, sortDir?, search?, pinned? | 200 { items, total, page, pageSize } | validation_failed |
| GET  | /v1/notes/:id | — | 200 NoteDTO | not_found, forbidden |
| PATCH| /v1/notes/:id | { title?, body?, pinned? } | 200 NoteDTO | validation_failed, not_found, forbidden |
| DELETE| /v1/notes/:id | — | 204 | not_found, forbidden |

# DTO
{ "id": "...", "ownerId": "...", "title": "...", "body": "...", "pinned": false,
  "createdAt": "...", "updatedAt": "..." }

# Scope
Every row scoped to caller.userId; cross-user access → forbidden.

# Query surface
SORTABLE = { title, createdAt, updatedAt }; pageSize cap 100.

# Non-goals
No panel UI. No changes to @template/ui, @template/storage, auth.

# Acceptance
curl -b $JAR -X POST localhost:8787/v1/notes -H 'content-type: application/json' \
  -d '{"title":"first"}'  →  201 with pinned:false
```

Paired with the **Target** file list from `docs/adding-a-resource.md` (steps 1–12 for an
API-only slice, 1–15 with the panel), this is the complete task brief.

## Review against the spec, not against the description

Read the diff with the spec open:

- [ ] Every field in the DTO example exists in `dto.ts` with that exact name and type
- [ ] Every row of the HTTP table exists in `apps/api/src/app.ts`'s route table and in
      `docs/api.md`
- [ ] No endpoint, field, or query parameter exists in the code that the spec does not
      list — extra surface is scope creep, not a bonus
- [ ] Invariants live in the entity, not in a use case or a route
- [ ] Sort columns match the whitelist in the spec
- [ ] Mutations check `caller.userId`
- [ ] The acceptance command was actually run against `docker compose up --build`, and
      its real output is quoted in the summary

An agent's summary claiming a contract holds is not evidence. The quoted response body
is.

## When the spec is wrong

Specs are cheap to change before generation and expensive after. If an invariant turns
out to be impossible (two use cases need the same ownership check, a sort column doesn't
exist on the table), stop, amend `docs/api.md` and the brief, and restart generation for
the affected layer only. Never let code drift from the contract and fix the document
afterwards — the document is what the next agent reads as truth.
