/**
 * Pages Function for /assessments, /assessments/{slug} and /assessments/{slug}/r/{token}.
 *
 * Assessments are published from the dashboard, so they have no prerendered file. Without this,
 * these URLs would serve the home page's HTML: its title, link preview and canonical. It takes the
 * built index.html and gives each assessment its own head and plain text for crawlers (the app
 * replaces the text when it starts). Results are private: generic title, never indexed or cached.
 */
type Env = {
  ASSETS: { fetch: (input: Request | string | URL) => Promise<Response> }
  B2B_UPSTREAM?: string
}

type Card = { slug: string; title: string; summary: string; minutes: number; questions: number }
type Detail = {
  slug: string
  title: string
  summary: string
  intro: { title: string; subtitle: string; benefits: string[]; trust?: string }
  questions: { label: string }[]
}
type Head = { title: string; description: string; path: string; body: string; index: boolean; status: number }

// Cloudflare's streaming HTML rewriter: a global of the Workers runtime.
type El = {
  getAttribute(name: string): string | null
  setAttribute(name: string, value: string): void
  setInnerContent(content: string, options?: { html: boolean }): void
  remove(): void
}
declare const HTMLRewriter: new () => {
  on(selector: string, handler: { element(element: El): void }): InstanceType<typeof HTMLRewriter>
  transform(response: Response): Response
}

const SITE = 'ماستري أكاديمي'
const LIST_TITLE = `تقييمات مجانية لفرق المبيعات | ${SITE}`
const LIST_DESCRIPTION = 'تقييمات قصيرة ومجانية تكشف نقاط القوة والفجوات في فريق مبيعاتك، مع توصيات عملية تبدأ بها هذا الأسبوع.'

const esc = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const shell = (inner: string) => `<main class="ma-container as-static">${inner}</main>`
const list = (items: string[]) => `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`

/** null = not published; undefined = the backend did not answer. */
async function api<T>(env: Env, path: string): Promise<T | null | undefined> {
  const base = (env.B2B_UPSTREAM?.trim() || 'https://api.b2b.emasteryacademy.com').replace(/\/+$/, '')
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 4000)
  try {
    const response = await fetch(`${base}/api/v1/crm/assessments${path}`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cf: { cacheTtlByStatus: { '200-299': 60, '404': 10, '500-599': 0 }, cacheEverything: true },
    } as RequestInit)
    if (response.status === 404) return null
    return response.ok ? ((await response.json()) as T) : undefined
  } catch {
    return undefined
  } finally {
    clearTimeout(timeout)
  }
}

async function headFor(parts: string[], env: Env): Promise<Head> {
  const generic = { title: LIST_TITLE, description: LIST_DESCRIPTION, path: '/assessments', body: shell(''), index: false }
  if (parts.length === 0) {
    const data = await api<{ items: Card[] }>(env, '')
    const cards = (data?.items ?? []).map(
      (card) => `<a href="/assessments/${esc(card.slug)}">${esc(card.title)}</a> <p>${esc(card.summary)}</p>`,
    )
    // An empty list is a thin page: indexed only once something is published.
    return {
      ...generic,
      body: shell(`<h1>تقييمات مجانية لفرق المبيعات</h1><p>${esc(LIST_DESCRIPTION)}</p>${list(cards)}`),
      index: cards.length > 0,
      status: 200,
    }
  }
  if (parts.length === 3 && parts[1] === 'r') return { ...generic, title: `نتيجة التقييم | ${SITE}`, status: 200 }
  if (parts.length !== 1) return { ...generic, status: 404 }

  const found = /^[a-z0-9-]{1,100}$/.test(parts[0]) ? await api<Detail>(env, `/${parts[0]}`) : null
  if (!found) return { ...generic, status: found === null ? 404 : 200 }
  return {
    title: `${found.title} | ${SITE}`,
    description: found.summary,
    path: `/assessments/${found.slug}`,
    index: true,
    status: 200,
    body: shell(
      `<h1>${esc(found.intro.title)}</h1><p>${esc(found.intro.subtitle)}</p>${list(found.intro.benefits.map(esc))}` +
        `<h2>أسئلة التقييم</h2>${list(found.questions.map((question) => esc(question.label)))}`,
    ),
  }
}

export const onRequest = async ({ request, env }: { request: Request; env: Env }): Promise<Response> => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } })
  }
  const url = new URL(request.url)
  const parts = url.pathname.split('/').filter(Boolean).slice(1)
  const [page, head] = await Promise.all([env.ASSETS.fetch(new URL('/', url)), headFor(parts, env)])
  const index = head.index && !url.hostname.endsWith('.pages.dev')

  const set = (attribute: string, value: string) => ({ element: (el: El) => el.setAttribute(attribute, value) })
  const own = (attribute: string) => ({
    // Keeps the site's canonical origin, which the build wrote into the template.
    element: (el: El) => el.setAttribute(attribute, new URL(head.path, el.getAttribute(attribute) ?? url.origin).toString()),
  })
  const remove = { element: (el: El) => el.remove() }

  const html = new HTMLRewriter()
    .on('title', { element: (el) => el.setInnerContent(head.title) })
    .on('meta[name="description"]', set('content', head.description))
    .on('meta[property="og:title"]', set('content', head.title))
    .on('meta[property="og:description"]', set('content', head.description))
    .on('meta[name="twitter:title"]', set('content', head.title))
    .on('meta[name="twitter:description"]', set('content', head.description))
    .on('meta[property="og:url"]', own('content'))
    .on('link[rel="canonical"]', own('href'))
    .on('link[rel="alternate"][hreflang]', own('href'))
    .on('meta[name="robots"]', index ? { element: () => undefined } : set('content', 'noindex,nofollow'))
    .on('script[type="application/ld+json"]', remove)
    .on('link[rel="preload"][as="image"]', remove)
    .on('#root', { element: (el) => el.setInnerContent(head.body, { html: true }) })
    .transform(page)

  const headers = new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    // public/_headers does not apply to Functions.
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cache-Control': 'private, no-store',
  })
  if (!index) headers.set('X-Robots-Tag', 'noindex, nofollow')
  return new Response(request.method === 'HEAD' ? null : html.body, { status: head.status, headers })
}
