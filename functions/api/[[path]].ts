/**
 * Cloudflare Pages Function: same-origin proxy for the public catalog API.
 *
 * The API's CORS only allows the production www origin, so on *.pages.dev the
 * page calls `/api/...` on its own host (see src/lib/api.ts) and this forwards
 * it, mirroring the Vite dev/preview proxy. Read-only: GET/HEAD only.
 */
const UPSTREAM = 'https://api.v3.emasteryacademy.com'
// The ops dashboard saves the site config on the B2B backend (mounted at /_b2b until the
// cutover), so that one path is read from there; everything else stays on the main API.
const SITE_CONFIG_PATH = '/api/v1/b2b/site-config'
const SITE_CONFIG_UPSTREAM = 'https://api.v3.emasteryacademy.com/_b2b'

export const onRequest = async ({ request }: { request: Request }): Promise<Response> => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } })
  }

  const url = new URL(request.url)
  const upstream =
    url.pathname === SITE_CONFIG_PATH
      ? new URL(SITE_CONFIG_UPSTREAM + url.pathname + url.search)
      : new URL(url.pathname + url.search, UPSTREAM)

  // Personalized company pages (/api/v1/crm/pages/{hash}) are private to whoever holds the link
  // and a revoked or refreshed page must change at once: never cache them at the edge.
  const personal = url.pathname.startsWith('/api/v1/crm/pages/')
  // The dashboard's site config (pixels, section order) should show up within a minute.
  const ttl = url.pathname === SITE_CONFIG_PATH ? 60 : 300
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
