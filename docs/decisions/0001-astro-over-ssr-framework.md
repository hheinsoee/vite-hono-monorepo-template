# 0001 — Astro for the public site, Vite SPA for the panel

Status: accepted · Supersedes the head-injection `server.ts` pattern this template shipped with.

## Context

The public site has exactly one server-rendering requirement: per-route
`<head>` metadata and JSON-LD, so search engines and social unfurlers see real
titles, descriptions and structured data in the raw HTML response. The admin
panel has the opposite shape — it is behind a login, it is never crawled, and
it is a long-lived stateful client.

Three options were on the table.

### 1. A full SSR framework (Next.js) for both

Gives streaming, RSC and ISR. Costs a render-to-string pass per request, a much
larger dependency surface, and a framework-shaped answer to a problem that is
only `<head>` deep. For a template, it also decides far more for the reader
than it should.

### 2. Vite SPA + a hand-written head-injection server (what this repo used to do)

`apps/web/server.ts` fetched the route's data, string-templated the `<head>`
into the built `index.html`, and shipped the body as a normal client-rendered
SPA. This genuinely works and is cheap:

- One HTTP call plus string templating per request — no server-side React
  render, so a single Node event-loop process serves many concurrent requests
  without the per-request memory multiplication of an SSR render path (or a
  process-per-request model like PHP-FPM).
- JSON-LD and OpenGraph only need to be **in the response bytes**. Google's
  structured-data parser and link unfurlers read `<head>`; they do not need the
  body server-rendered.

Its costs are the reason it was dropped here: it is bespoke infrastructure that
every reader of the template has to understand and maintain, the body stays
client-rendered anyway, and it forces a second constraint on the service worker
(see below).

### 3. Astro for the public site, Vite SPA for the panel — chosen

Astro renders real HTML at build time (or per request, if you add an adapter),
so `<head>`, body copy and JSON-LD are all in the response with no custom
server to maintain. It ships zero client JavaScript unless a component asks for
it, which is the right default for marketing and docs pages. The panel stays a
plain Vite SPA because none of that matters behind a login.

## Consequences

- `apps/web/server.ts`, the Workbox service worker and the `messages/*.json`
  i18n setup were removed with the old app. If you need offline support or
  localisation, add `@astrojs/` integrations rather than resurrecting them.
- If you later need streaming, RSC or ISR, do not bend this pattern into it —
  reach for a full SSR framework at that point. Astro's own SSR adapters cover
  most of the middle ground first.
- The PWA constraint that used to matter here is gone, but it is worth knowing
  why it existed: precaching `index.html` would have let the service worker
  serve the stale, pre-injection shell for every navigation, silently defeating
  the head injection. Any future offline work on an SSR'd page needs the same
  care — prefer `NetworkFirst` for navigations.
