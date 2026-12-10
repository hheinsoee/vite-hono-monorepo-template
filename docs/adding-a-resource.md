# Adding a Resource

This is the core value of the template: every file the `Item` slice touches, in the
order you'd touch them, with a real snippet from that slice so you can copy the shape
instead of guessing it. Swap `Item`/`item`/`items` for your resource name throughout.

## 1. Domain entity

`packages/core/src/domain/<resource>/<resource>.ts` — private props, a `create` factory
that enforces invariants, `restore` for rehydration, behaviour methods instead of
setters:

```ts
// packages/core/src/domain/item/item.ts
export class Item {
  private constructor(private props: ItemProps) {}

  static create(input: { id: string; ownerId: string; name: string; note?: string; now: Date }): Item {
    const name = input.name.trim();
    if (name.length < 2) throw new ValidationError('Name must be at least 2 characters', 'name');
    // ...
  }

  static restore(props: ItemProps): Item {
    return new Item(props);
  }
}
```

Export it from `packages/core/src/domain/index.ts`.

## 2. Repository port

`packages/core/src/application/ports/repositories.ts` — add a `<Resource>Query`, a
`<Resource>Repository`, and extend `Repositories`:

```ts
export interface ItemQuery extends PageRequest {
  ownerId: string;
  search?: string;
  archived?: boolean;
}

export interface ItemRepository {
  findById(id: string): Promise<Item | null>;
  search(query: ItemQuery): Promise<Page<Item>>;
  save(item: Item): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface Repositories {
  items: ItemRepository;
}
```

## 3. Use cases

One class per operation in `packages/core/src/application/use-cases/<resources>/`,
each implementing `UseCase<Input, Output>`:

```ts
// packages/core/src/application/use-cases/items/create-item.ts
export class CreateItem implements UseCase<CreateItemInput, ItemDTO> {
  constructor(
    private readonly items: ItemRepository,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async execute(input: CreateItemInput, caller: Caller): Promise<ItemDTO> {
    const item = Item.create({ id: this.ids.next(), ownerId: caller.userId, name: input.name, note: input.note, now: this.clock.now() });
    await this.items.save(item);
    return toItemDTO(item);
  }
}
```

Write the matching `List<Resources>`, `Get<Resource>`, `Update<Resource>`,
`Delete<Resource>` — see `get-item.ts`/`update-item.ts`/`delete-item.ts` for the
ownership check (`if (item.ownerId !== caller.userId) throw new ForbiddenError(...)`).

## 4. DTO

Add the shape and mapper to `packages/core/src/application/dto.ts` — this is also
where every DTO in the template lives; there is no separate `packages/shared`:

```ts
export interface ItemDTO {
  id: string; ownerId: string; name: string; note: string;
  archived: boolean; createdAt: string; updatedAt: string;
}

export const toItemDTO = (item: Item): ItemDTO => { /* snapshot -> ISO dates */ };
```

## 5. Barrel export

`packages/core/src/application/index.ts` — re-export the new use cases:

```ts
export * from './use-cases/items/create-item.js';
export * from './use-cases/items/list-items.js';
// ...
```

## 6. Drizzle table

`packages/db/src/schema/app.ts` — owner FK, timestamps, an index for the list query:

```ts
export const item = pgTable('item', {
  id: text('id').primaryKey(),
  ownerId: text('owner_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  note: text('note').notNull().default(''),
  archived: boolean('archived').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('item_owner_idx').on(t.ownerId, t.createdAt)]);
```

Add the mapper pair to `packages/db/src/mappers.ts` (`itemFromRow`/`itemToRow`), then
run `pnpm db:generate` to produce the migration under `packages/db/drizzle/`.

## 7. Repository implementation

`packages/db/src/repositories/<resource>-repository.ts` — implements the port over the
table, with a whitelisted sort-column map so the client names a column, never injects
one:

```ts
// packages/db/src/repositories/item-repository.ts
const SORTABLE = { name: item.name, createdAt: item.createdAt, updatedAt: item.updatedAt } as const;

export class DrizzleItemRepository implements ItemRepository {
  constructor(private readonly db: Database) {}
  async findById(id: string): Promise<Item | null> { /* ... */ }
  async search(query: ItemQuery): Promise<Page<Item>> { /* ... */ }
  async save(entity: Item): Promise<void> { /* insert ... onConflictDoUpdate */ }
  async delete(id: string): Promise<void> { /* ... */ }
}
```

Export it from `packages/db/src/index.ts`.

## 8. `buildRepositories`

`packages/db/src/unit-of-work.ts` — register the new repository:

```ts
export const buildRepositories = (db: Database): Repositories => ({
  items: new DrizzleItemRepository(db),
});
```

`DrizzleUnitOfWork` needs no change — it already rebuilds `Repositories` from
`buildRepositories` inside each transaction.

## 9. Container

`apps/api/src/container.ts` — the composition root. Instantiate the new use cases;
nothing already in `useCases` changes:

```ts
useCases: {
  listItems: new ListItems(repos.items),
  getItem: new GetItem(repos.items),
  createItem: new CreateItem(repos.items, ids, clock),
  updateItem: new UpdateItem(repos.items, clock),
  deleteItem: new DeleteItem(repos.items),
},
```

## 10. Zod schemas

`apps/api/src/http/schemas.ts` — request validation at the edge (the domain re-checks
its own invariants regardless):

```ts
export const createItemBody = z.object({
  name: z.string().min(2).max(120),
  note: z.string().max(2000).optional(),
});
```

## 11. Route

`apps/api/src/routes/<resources>.ts` — thin edge: parse, delegate, serialise, no
business rules:

```ts
// apps/api/src/routes/items.ts
export const items = new Hono<AppEnv>()
  .use(requireUser)
  .get('/', async (c) => {
    const query = listItemsQuery.parse(c.req.query());
    return c.json(await c.get('container').useCases.listItems.execute(query, c.get('caller')));
  })
  .post('/', async (c) => {
    const body = createItemBody.parse(await c.req.json());
    return c.json(await c.get('container').useCases.createItem.execute(body, c.get('caller')), 201);
  });
  // .get('/:id'), .patch('/:id'), .delete('/:id') — same shape
```

## 12. `app.ts`

`apps/api/src/app.ts` — mount the route:

```ts
app.route('/v1/items', items);
```

## 13. Panel API module

`apps/admin/src/api/items.ts` — typed wrappers over `apiFetch` from
`apps/admin/src/lib/api.ts`: `listItems`, `getItem`, `createItem`, `updateItem`,
`deleteItem` against `/v1/items`.

## 14. Panel hook

`apps/admin/src/hooks/use-items.ts` — `useItems(params)` TanStack Query list hook plus
query-key helpers; `apps/admin/src/hooks/use-item.ts` — `useItem(id)` plus
`useCreateItem`/`useUpdateItem`/`useDeleteItem` mutations that invalidate the list
query key on success.

## 15. Panel page

`apps/admin/src/pages/items-page.tsx` (list route `/`: search, archived filter,
pagination, sort, create dialog, row actions) and
`apps/admin/src/pages/item-detail-page.tsx` (route `/items/:id`: edit, archive toggle,
delete). Wire both into `apps/admin/src/App.tsx`'s route table.

## Verification

```bash
pnpm --filter @template/core typecheck
pnpm --filter @template/db db:generate   # new migration for the new table
pnpm typecheck                           # every workspace
pnpm build                               # packages/* then apps/*
docker compose up --build                # migrate + seed + serve, smoke-test the new route
```

## Going multi-tenant

The template is deliberately single-user: a `Caller` is just a `userId`, and
`Item` is owned by the user who created it. Most real products need a tenant
(a brand, an organisation, a workspace) with roles on it. Adding that later is
mechanical, and it is far easier than removing it from a template that assumed
it. The changes, in order:

1. **Domain** — add `packages/core/src/domain/identity/membership.ts`: a
   `Membership { userId, tenantId, role }` with an ordered role rank and an
   `assert(minimum)` that throws `ForbiddenError`. Authorisation is a domain
   rule, not middleware trivia.
2. **Caller** — widen `Caller` in `use-cases/use-case.ts` to
   `{ userId: string; tenantId: string }`, and add a
   `requireMembership(memberships, caller, minimum)` helper next to it.
3. **Ports** — add `MembershipRepository.find(userId, tenantId)` and put
   `memberships` on `Repositories`.
4. **Use cases** — begin each `execute` with
   `await requireMembership(this.memberships, caller, 'manager')`, and scope
   every query by `caller.tenantId` instead of `caller.userId`. The minimum
   role per use case is the only thing that differs between them.
5. **Database** — add `tenant` and `member` tables (composite primary key
   `(user_id, tenant_id)`), swap `item.owner_id` for `item.tenant_id`, and
   index `(tenant_id, created_at)` for the list query.
6. **HTTP edge** — resolve the tenant in a `requireTenant` middleware from an
   `X-Tenant-Id` header (panel) or a path segment, and set it on the `Caller`.
   The middleware only *reads* the header; whether the caller may act on that
   tenant is decided by `requireMembership` inside the use case.
7. **Onboarding** — a signed-up user has no tenant yet. Add a `CreateWorkspace`
   use case that creates the tenant and grants the caller the owner role, and
   a panel route that shows it when `GET /v1/me` returns an empty tenant list.
8. **Panel** — a tenant provider that loads the list once, persists the active
   tenant id, and injects the header in `lib/api.ts`; a switcher in the shell.

Everything else — error mapping, pagination, uploads, the UI package — is
unchanged, which is the point of keeping authorisation inside the application
layer rather than in the routes.
