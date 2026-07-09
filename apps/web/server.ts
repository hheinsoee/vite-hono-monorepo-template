import path from 'node:path'
import { readFile } from 'node:fs/promises'
import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'

// Head-only SSR: no React rendering happens here. One HTTP call to apps/api
// + string templating per request. The app body stays client-rendered
// (mounted by src/main.tsx). Chosen over a full SSR framework because only
// <head> (metadata + JSON-LD) needs to be server-rendered for SEO — see
// README for the RAM/CPU reasoning behind this split.

const port = Number(process.env.PORT ?? 3000)
const publicUrl = process.env.PUBLIC_URL ?? `http://localhost:${port}`
const apiUrl = process.env.API_URL ?? 'http://localhost:8787'
const clientDir = path.resolve(process.cwd(), 'dist/client')
const templatePath = path.join(clientDir, 'index.html')

let templateCache: string | null = null
async function getTemplate(): Promise<string> {
  templateCache ??= await readFile(templatePath, 'utf8')
  return templateCache
}

function escapeHtml(value: string): string {
  const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
  return value.replace(/[&<>"']/g, (c) => map[c]!)
}

interface HeadData {
  title: string
  description: string
  path: string
  robots?: string
  jsonLd?: unknown
}

interface ItemForHead {
  name: string
  category: string
  status: string
}

function renderHead(data: HeadData): string {
  const url = `${publicUrl}${data.path}`
  const parts = [
    `<title>${escapeHtml(data.title)}</title>`,
    `<meta name="description" content="${escapeHtml(data.description)}" />`,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    data.robots ? `<meta name="robots" content="${escapeHtml(data.robots)}" />` : '',
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${escapeHtml(data.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(data.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    data.jsonLd ? `<script type="application/ld+json">${JSON.stringify(data.jsonLd)}</script>` : '',
  ]
  return parts.filter(Boolean).join('\n    ')
}

function headForHome(): HeadData {
  return {
    title: 'Template App',
    description: 'Vite SPA + Hono head-injection server starter template.',
    path: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Template App',
      url: publicUrl,
    },
  }
}

async function headForItem(id: string): Promise<HeadData> {
  const itemPath = `/item/${id}`
  const res = await fetch(`${apiUrl}/items/${encodeURIComponent(id)}`)

  if (!res.ok) {
    return {
      title: 'Item not found',
      description: 'This item is no longer available.',
      path: itemPath,
      robots: 'noindex',
    }
  }

  const item = (await res.json()) as ItemForHead
  const title = `${item.name} | Template App`
  const description = `${item.name} (${item.category}) — ${item.status}.`

  return {
    title,
    description,
    path: itemPath,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: item.name,
      category: item.category,
    },
  }
}

async function resolveHead(pathname: string): Promise<HeadData> {
  const itemMatch = /^\/item\/([^/]+)\/?$/.exec(pathname)
  if (itemMatch?.[1]) return headForItem(decodeURIComponent(itemMatch[1]))
  return headForHome()
}

const app = new Hono()

// Static assets/PWA files (manifest, sw.js, workbox-*.js, icons) only —
// deliberately excludes index.html. serveStatic treats "/" as index.html
// by directory-index convention, which would otherwise intercept every
// page route before it reaches the head-injection handler below and serve
// the raw, pre-injection shell. Real static files always have an
// extension; page routes (/, /item/:id) never do.
app.use('*', async (c, next) => {
  const pathname = new URL(c.req.url).pathname
  if (pathname === '/' || !path.extname(pathname)) return next()
  return serveStatic({ root: 'dist/client' })(c, next)
})

app.get('*', async (c) => {
  const template = await getTemplate()
  const head = await resolveHead(new URL(c.req.url).pathname)
  return c.html(template.replace('<!--app-head-->', renderHead(head)))
})

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`web listening on http://localhost:${info.port}`)
})
