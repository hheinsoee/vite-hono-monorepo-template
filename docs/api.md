# API Reference

Base URL: `http://localhost:8787`. Auth is a Better Auth session cookie; every
authenticated request needs `credentials: 'include'` (browser) or a cookie jar (curl).
There is no tenant/brand header — every resource is scoped to the signed-in user.

Error shape: `{ "error": { "code": string, "message": string, "issues"?: unknown } }`.

| code | status |
|---|---|
| `validation_failed` | 422 |
| `not_found` | 404 |
| `conflict` | 409 |
| `forbidden` | 403 |
| (no session) | 401 |
| `internal_error` | 500 |

## `GET /health`

No auth. → `200 { "ok": true, "service": "api" }`.

## Auth — `/api/auth/*` (Better Auth)

| method | path | auth | body | response |
|---|---|---|---|---|
| POST | `/api/auth/sign-up/email` | none | `{ name, email, password }` (password ≥ 8 chars) | sets session cookie |
| POST | `/api/auth/sign-in/email` | none | `{ email, password }` | sets session cookie |
| POST | `/api/auth/sign-out` | session | — | clears session cookie |
| GET | `/api/auth/get-session` | session | — | Better Auth session object |

## `GET /v1/me`

Auth: session. → `200 { "userId": string, "name": string, "email": string }`.

## `POST /v1/uploads`

Auth: session. Request (`uploadTicketBody`): `{ "contentType": string (min 3), "extension"?: string (≤8) }`.
→ `201 { "key": string, "uploadUrl": string, "publicUrl": string }`. The browser then
`PUT`s the file bytes straight to `uploadUrl` with that `Content-Type` — the bytes never
pass through the API.

## Items — `apps/api/src/routes/items.ts`

All routes behind `requireUser` (401 without a valid session). Every item is scoped to
`caller.userId`; reading or mutating another user's item returns `forbidden`.

| method | path | request | response | errors |
|---|---|---|---|---|
| GET | `/v1/items` | query: `page?`, `pageSize?` (≤100), `sortBy?` (`name`\|`createdAt`\|`updatedAt`), `sortDir?` (`asc`\|`desc`), `search?`, `archived?` (`true`\|`false`) | `200 { items: ItemDTO[], total, page, pageSize }` | `validation_failed` |
| POST | `/v1/items` | `{ "name": string (2–120), "note"?: string (≤2000) }` | `201 ItemDTO` | `validation_failed` |
| GET | `/v1/items/:id` | — | `200 ItemDTO` | `not_found`, `forbidden` |
| PATCH | `/v1/items/:id` | `{ "name"?: string (2–120), "note"?: string (≤2000), "archived"?: boolean }` | `200 ItemDTO` | `validation_failed`, `not_found`, `forbidden` |
| DELETE | `/v1/items/:id` | — | `204` (no body) | `not_found`, `forbidden` |

`ItemDTO` (defined in `packages/core/src/application/dto.ts`):

```json
{
  "id": "string",
  "ownerId": "string",
  "name": "string",
  "note": "string",
  "archived": false,
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z"
}
```

## curl walkthrough (cookie jar)

```bash
JAR=cookies.txt

# sign up (also signs in — autoSignIn is on)
curl -c $JAR -b $JAR -X POST http://localhost:8787/api/auth/sign-up/email \
  -H 'Content-Type: application/json' \
  -d '{"name":"Ada","email":"ada@example.com","password":"correcthorse"}'

# confirm the session
curl -b $JAR http://localhost:8787/v1/me

# create an item
curl -b $JAR -X POST http://localhost:8787/v1/items \
  -H 'Content-Type: application/json' \
  -d '{"name":"My first item","note":"from curl"}'

# list, sorted by name ascending
curl -b $JAR 'http://localhost:8787/v1/items?page=1&pageSize=20&sortBy=name&sortDir=asc'

# patch (archive it)
curl -b $JAR -X PATCH http://localhost:8787/v1/items/<id> \
  -H 'Content-Type: application/json' \
  -d '{"archived":true}'

# delete
curl -b $JAR -X DELETE http://localhost:8787/v1/items/<id> -w '%{http_code}\n'

# request a pre-signed upload
curl -b $JAR -X POST http://localhost:8787/v1/uploads \
  -H 'Content-Type: application/json' \
  -d '{"contentType":"image/png","extension":"png"}'
```
