import { fetchCountries } from '../_lib/countries.ts'

type Env = { REST_COUNTRY_TOKEN?: string }
type Context = {
  request: Request
  env: Env
  waitUntil?: (promise: Promise<unknown>) => void
}

type CacheLike = {
  match(request: Request): Promise<Response | undefined>
  put(request: Request, response: Response): Promise<void>
}

const CACHE_TTL = 60 * 60 * 24

function json(body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extra,
    },
  })
}

function defaultCache(): CacheLike | undefined {
  return (globalThis as { caches?: { default?: CacheLike } }).caches?.default
}

/**
 * GET /api/countries — Arabic/English names and calling codes for the country
 * combobox. The REST Countries token stays server-side; the result is cached
 * at the edge for a day so each POP pays the three page requests once.
 */
export const onRequestGet = async ({ request, env, waitUntil }: Context): Promise<Response> => {
  const token = env.REST_COUNTRY_TOKEN
  if (!token) return json({ error: 'not_configured' }, 503)

  const cache = defaultCache()
  const cacheKey = new Request(new URL('/api/countries?v=1', request.url).toString(), { method: 'GET' })
  const hit = await cache?.match(cacheKey)
  if (hit) return hit

  try {
    const countries = await fetchCountries(token)
    if (countries.length === 0) throw new Error('REST_COUNTRIES_EMPTY')
    const response = json(
      { countries },
      200,
      { 'Cache-Control': `public, max-age=${CACHE_TTL}, s-maxage=${CACHE_TTL}` },
    )
    if (cache) {
      const put = cache.put(cacheKey, response.clone()).catch(() => {})
      if (waitUntil) waitUntil(put)
      else void put
    }
    return response
  } catch (error) {
    console.error('REST Countries request failed:', error)
    return json({ error: 'countries_unavailable' }, 502)
  }
}
