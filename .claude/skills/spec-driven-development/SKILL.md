---
name: spec-driven-development
description: Write the observable contract before any code in this monorepo — resource invariants, HTTP table, DTO, scope, query surface, non-goals, acceptance. Use when adding or changing a resource, endpoint, or use case in apps/api, packages/core, or packages/db.
---

Full reasoning: `docs/spec-driven-development.md`. Loop and verification gates:
`docs/ai-sdlc.md`. File-by-file plan: `docs/adding-a-resource.md`.

## Rule

No file is created until the contract exists in writing. Write the spec, land it in
`docs/api.md`, then generate.

## Spec checklist (all eight, or it is not a spec)

1. **Resource** — entity name, fields with types.
2. **Invariants** — rules that always hold; they live in `create()` and behaviour
   methods under `packages/core/src/domain/**`, never in a use case or route.
3. **Operations** — one named use case per line, one class per file, one
   `execute(input, caller)`. A branch on mode means two use cases.
4. **HTTP** — method, path, request, success status + body, error codes, in the table
   shape of `docs/api.md` (`validation_failed` 422, `not_found` 404, `conflict` 409,
   `forbidden` 403, no session 401).
5. **DTO** — literal JSON example matching `packages/core/src/application/dto.ts`.
6. **Scope** — the field that scopes rows (`caller.userId`); cross-user access →
   `forbidden`.
7. **Query surface** — whitelisted sort columns, filters, page-size cap. Never
   interpolate a sort column from the request.
8. **Non-goals + acceptance** — what must not change, and one observable check (curl
   with expected status/body, or a rendered page).

Points 4, 5 and 7 are copied into `docs/api.md` as part of the change, not left in chat.

## Order

intent → contract in `docs/api.md` → task brief (Target / Contract / Non-goals /
Acceptance) → file list from `docs/adding-a-resource.md` → generate layer by layer →
`pnpm typecheck`, `pnpm build`, `docker compose up --build`, acceptance command.

If verification proves the contract wrong, amend `docs/api.md` first and regenerate the
affected layer. Never let code drift and patch the doc afterwards.

## Review

Read the diff with the spec open. Reject any endpoint, field, or query parameter the
spec does not list. Quote the real acceptance output in the summary — a claim that the
contract holds is not evidence.
