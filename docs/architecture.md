# Architecture

Clean architecture: dependencies point inward, toward the domain. Outer layers may
import inner layers; inner layers never import outer ones.

```mermaid
graph TD
  subgraph "apps/api — presentation"
    Routes["routes/items.ts, routes/session.ts"]
    App["app.ts (wiring, CORS, error mapping)"]
    Container["container.ts (composition root)"]
  end
  subgraph "@template/db / @template/storage — infrastructure"
    DrizzleRepo["DrizzleItemRepository"]
    UoW["DrizzleUnitOfWork"]
    S3["S3FileStorage"]
  end
  subgraph "@template/core/application"
    UseCases["CreateItem, ListItems, GetItem, UpdateItem, DeleteItem"]
    Ports["ItemRepository, Repositories, UnitOfWork, Clock, IdGenerator, FileStorage (ports)"]
  end
  subgraph "@template/core/domain"
    Item["Item aggregate"]
    Errors["DomainError family, Page/PageRequest"]
  end

  Routes --> App --> Container
  Container --> DrizzleRepo
  Container --> UoW
  Container --> S3
  Container --> UseCases
  DrizzleRepo -.implements.-> Ports
  S3 -.implements.-> Ports
  UseCases --> Ports
  UseCases --> Item
  UseCases --> Errors
```

The arrow from infrastructure to ports is dashed because it runs backward from the
dependency direction: `DrizzleItemRepository` and `S3FileStorage` *implement*
interfaces owned by `@template/core/application`, they don't import concrete classes
from it. `@template/core` has no dependency — in `package.json` or in source — on
`@template/db`, `@template/storage`, Hono, or Drizzle. Only `container.ts` is allowed
to know every concrete class; that's what "composition root" means in `container.ts`'s
own comment.

## Layers

| layer | lives in | responsibility |
|---|---|---|
| domain | `packages/core/src/domain/` | `Item` aggregate: private props, a `create` factory that enforces invariants (name 2–120 chars), `restore` for rehydration, behaviour methods (`rename`, `annotate`, `archive`, `restoreFromArchive`) instead of setters. Shared `DomainError`/`ValidationError`/`NotFoundError`/`ConflictError`/`ForbiddenError`, and `Page`/`PageRequest`/`normalisePage`. Never imports anything outside `domain/`. |
| application | `packages/core/src/application/` | Ports (`ItemRepository`, `Repositories`, `UnitOfWork`, `Clock`, `IdGenerator`, `FileStorage`, `Logger`) that infrastructure implements; one class per use case (`CreateItem`, `ListItems`, `GetItem`, `UpdateItem`, `DeleteItem`), each implementing `UseCase<Input, Output>`; `Caller` (`{ userId }`) resolved once at the HTTP edge; `ItemDTO` + `toItemDTO` so entities never cross the HTTP boundary. |
| infrastructure | `packages/db/`, `packages/storage/` | `DrizzleItemRepository` implements `ItemRepository` over the `item` Drizzle table; `buildRepositories` assembles a `Repositories`; `DrizzleUnitOfWork` runs a Postgres transaction per use-case call and rebuilds repositories against the transaction connection; `S3FileStorage` implements `FileStorage` with pre-signed PUT URLs (MinIO in dev, any S3-compatible bucket in production). |
| presentation | `apps/api/` | `container.ts` is the only module that imports every concrete class and wires them into `useCases`; `routes/items.ts` and `routes/session.ts` parse with Zod, call a use case, serialise the result — no business rules; `http/errors.ts` maps `DomainError.code` → HTTP status once; `http/middleware.ts`'s `requireUser` turns the Better Auth session into a `Caller`. |

## Where SRP and OCP actually bite

| principle | where it shows up |
|---|---|
| **SRP** — one reason to change | Each use case (`CreateItem`, `UpdateItem`, …) is a single class with one `execute` method and one job. Changing how items are validated touches `Item.create`/`Item.rename`; changing how they're listed touches only `ListItems`; changing how they're persisted touches only `DrizzleItemRepository`. No class mixes "what" (business rule) with "how" (SQL, HTTP). |
| **OCP** — open for extension, closed for modification | Adding a sixth use case (e.g. a bulk-archive operation) means adding a new class and wiring it into `container.ts`'s `useCases` object and a new route — `CreateItem` through `DeleteItem` are untouched. The `UseCase<Input, Output>` interface itself (see its doc comment in `use-case.ts`) is designed so "new behaviour arrives as a new class rather than a new branch". Swapping storage backends (MinIO → AWS S3 → Cloudflare R2) means writing a new `FileStorage` implementation; `container.ts` changes one constructor call, nothing in `@template/core` changes at all. |

## Worked trace: `POST /v1/items`

1. **`apps/api/src/app.ts`** routes `POST /v1/items` to `routes/items.ts`, which runs
   behind `requireUser`.
2. **`http/middleware.ts`** (`requireUser`) calls
   `container.auth.api.getSession(...)`; on a valid session it sets
   `c.set('caller', { userId: session.user.id })` — the only place a Better Auth
   session becomes a `Caller`.
3. **`routes/items.ts`**'s `.post('/')` handler parses the body with
   `createItemBody` (`http/schemas.ts`: `{ name: string (2–120), note?: string (≤2000) }`)
   and calls `container.useCases.createItem.execute(body, caller)`.
4. **`CreateItem.execute`** (`application/use-cases/items/create-item.ts`) calls
   `Item.create({ id: ids.next(), ownerId: caller.userId, name, note, now: clock.now() })`
   — the domain re-validates the name regardless of what Zod already checked — then
   `await this.items.save(item)` against the `ItemRepository` port, and returns
   `toItemDTO(item)`.
5. **`DrizzleItemRepository.save`** (`packages/db/src/repositories/item-repository.ts`)
   maps the aggregate to a row with `itemToRow` and runs
   `db.insert(item).values(row).onConflictDoUpdate(...)` against the `item` Postgres
   table.
6. Back in `routes/items.ts`, the resulting `ItemDTO` is returned as
   `c.json(dto, 201)`. Any `ValidationError` thrown in step 4 instead propagates to
   `app.onError(toErrorResponse)` (`http/errors.ts`), which maps `code: 'validation_failed'`
   to HTTP 422.
