/**
 * Cloudflare Pages Function: same-origin proxy for the public catalog API.
 *
 * The API's CORS only allows the production www origin, so on *.pages.dev the
 * page calls `/api/...` on its own host (see src/lib/api.ts) and this forwards
 * it, mirroring the Vite dev/preview proxy. Read-only: GET/HEAD only.
 */
// Upstreams come from Pages variables, so the B2B cutover is a variable change, not a deploy.
//   CATALOG_UPSTREAM      the B2C API: catalog, search, everything not listed below
//   B2B_UPSTREAM          Sales Academy paths (/api/v1/b2b/*, /api/v1/crm/*): the B2B backend
//   SITE_CONFIG_UPSTREAM  the dashboard's site config, already on the B2B backend
type Env = { CATALOG_UPSTREAM?: string; B2B_UPSTREAM?: string; SITE_CONFIG_UPSTREAM?: string }

const DEFAULT_CATALOG = 'https://api.v3.emasteryacademy.com'
const DEFAULT_B2B = 'https://api.b2b.emasteryacademy.com'
const DEFAULT_SITE_CONFIG = 'https://api.b2b.emasteryacademy.com'
const SITE_CONFIG_PATH = '/api/v1/b2b/site-config'

const base = (value: string | undefined, fallback: string) => (value?.trim() || fallback).replace(/\/+$/, '')

/** Which API serves this path (an upstream may carry a path prefix, e.g. https://api.v3…/_b2b). */
export function upstreamFor(pathname: string, env: Env): string {
  if (pathname === SITE_CONFIG_PATH) return base(env.SITE_CONFIG_UPSTREAM, DEFAULT_SITE_CONFIG)
  if (pathname.startsWith('/api/v1/b2b/') || pathname.startsWith('/api/v1/crm/')) {
    return base(env.B2B_UPSTREAM, DEFAULT_B2B)
  }
  return base(env.CATALOG_UPSTREAM, DEFAULT_CATALOG)
}

export const onRequest = async ({ request, env }: { request: Request; env: Env }): Promise<Response> => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } })
  }

  const url = new URL(request.url)
  const upstream = new URL(upstreamFor(url.pathname, env ?? {}) + url.pathname + url.search)

  // Personalized company pages (/api/v1/crm/pages/{hash}) and assessment results are private to whoever holds the link
  // and a revoked or refreshed page must change at once: never cache them at the edge.
  const personal =
    url.pathname.startsWith('/api/v1/crm/pages/') || url.pathname.startsWith('/api/v1/crm/assessments/results/')
  // What the dashboard publishes (site config, assessments) should show up within a minute.
  const live = url.pathname === SITE_CONFIG_PATH || url.pathname.startsWith('/api/v1/crm/assessments')
  const ttl = live ? 60 : 300
  const response = await fetch(upstream.toString(), {
    method: request.method,
    headers: { Accept: request.headers.get('Accept') ?? 'application/json' },
    ...(personal ? {} : { cf: { cacheTtl: ttl, cacheEverything: true } }),
  } as RequestInit)

  const headers = new Headers(response.headers)
  headers.delete('set-cookie')
  headers.set('Cache-Control', personal ? 'private, no-store' : `public, max-age=${ttl}`)
  if (personal) headers.set('X-Robots-Tag', 'noindex, nofollow')
  return new Response(response.body, { status: response.status, headers })
}
