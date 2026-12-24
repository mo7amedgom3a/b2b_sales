import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import type { Plugin } from 'vite'
import { submitLead } from './functions/_lib/leads.ts'
import { MAX_ASSESSMENT_BODY, forwardAssessment } from './functions/_lib/assessments.ts'
import { submitVisitor } from './functions/_lib/visitors.ts'
import { forwardPageView } from './functions/_lib/pagesView.ts'
import { fetchCountries } from './functions/_lib/countries.ts'
import type { CountryRecord } from './functions/_lib/countries.ts'
import { seo } from './scripts/seo-plugin.ts'

type Next = (error?: unknown) => void

const MAX_BODY = 20_000
const MAX_VISITOR_BODY = 4_000
const ASSESSMENT_PATH = /^\/api\/assessments\/([^/]+)\/([^/]+)$/

function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
): void {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  for (const [name, value] of Object.entries(headers)) res.setHeader(name, value)
  res.end(JSON.stringify(body))
}

function sameOrigin(req: IncomingMessage): boolean {
  const origin = req.headers.origin
  if (!origin) return true
  const host = req.headers.host
  if (!host) return false
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

async function readJson(req: IncomingMessage, max = MAX_BODY): Promise<unknown> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    const buffer = typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer)
    size += buffer.length
    if (size > max) throw new Error('PAYLOAD_TOO_LARGE')
    chunks.push(buffer)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

/**
 * Local stand-in for the Pages Functions in `functions/api/`.
 *
 * `npm run dev` / `npm run preview` keep working without Wrangler: this
 * middleware serves `/api/leads`, `/api/visitors`, `/api/assessments/*` and `/api/countries` with the same handlers and
 * reads the secrets from `.env.local`. Everything else under `/api` still goes
 * to the catalog API through the proxy below.
 */
function localApi(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), '')
  const leadEnv = {
    BACKEND_URL: env.BACKEND_URL,
    CRM_INTAKE_KEY: env.CRM_INTAKE_KEY,
    BITRIX24_WEBHOOK_URL: env.BITRIX24_WEBHOOK_URL,
  }
  const token = env.REST_COUNTRY_TOKEN
  let countriesRequest: Promise<CountryRecord[]> | null = null

  const handle = async (req: IncomingMessage, res: ServerResponse, pathname: string): Promise<void> => {
    if (pathname === '/api/leads') {
      if (req.method !== 'POST') {
        sendJson(res, 405, { error: 'method_not_allowed' })
        return
      }
      if (!sameOrigin(req)) {
        sendJson(res, 403, { error: 'forbidden' })
        return
      }
      let body: unknown
      try {
        body = await readJson(req)
      } catch (error) {
        const tooLarge = error instanceof Error && error.message === 'PAYLOAD_TOO_LARGE'
        sendJson(res, tooLarge ? 413 : 400, { error: tooLarge ? 'payload_too_large' : 'bad_request' })
        return
      }

      const header = req.headers['idempotency-key']
      const result = await submitLead(leadEnv, body, typeof header === 'string' ? header : null)
      if (result.ok) {
        if (result.via !== 'skipped') console.info(`[local-api] lead accepted via ${result.via}`)
        sendJson(res, 200, { ok: true })
      } else {
        const status = result.error === 'bad_request' ? 400 : result.error === 'not_configured' ? 503 : 502
        sendJson(res, status, { error: result.error })
      }
      return
    }

    if (pathname === '/api/visitors') {
      if (req.method !== 'POST') {
        sendJson(res, 405, { error: 'method_not_allowed' })
        return
      }
      if (!sameOrigin(req)) {
        sendJson(res, 403, { error: 'forbidden' })
        return
      }
      let body: unknown
      try {
        body = await readJson(req, MAX_VISITOR_BODY)
      } catch (error) {
        const tooLarge = error instanceof Error && error.message === 'PAYLOAD_TOO_LARGE'
        sendJson(res, tooLarge ? 413 : 400, { error: tooLarge ? 'payload_too_large' : 'bad_request' })
        return
      }
      const result = await submitVisitor(leadEnv, body)
      if (!result.ok) {
        sendJson(res, 400, { error: result.error })
        return
      }
      if (result.via === 'backend') console.info('[local-api] known visitor sent to the backend')
      sendJson(res, 202, { ok: true })
      return
    }

    const assessment = ASSESSMENT_PATH.exec(pathname)
    if (assessment) {
      if (req.method !== 'POST') {
        sendJson(res, 405, { error: 'method_not_allowed' })
        return
      }
      if (!sameOrigin(req)) {
        sendJson(res, 403, { error: 'forbidden' })
        return
      }
      let body: unknown
      try {
        body = await readJson(req, MAX_ASSESSMENT_BODY)
      } catch {
        sendJson(res, 400, { error: 'bad_request' })
        return
      }
      const reply = await forwardAssessment(leadEnv, assessment[1], assessment[2], body, req.socket.remoteAddress ?? null)
      sendJson(res, reply.status, reply.body)
      return
    }

    if (pathname === '/api/pages-view') {
      if (req.method !== 'POST') {
        sendJson(res, 405, { error: 'method_not_allowed' })
        return
      }
      let body: unknown
      try {
        body = await readJson(req, MAX_VISITOR_BODY)
      } catch {
        sendJson(res, 400, { error: 'bad_request' })
        return
      }
      const result = await forwardPageView(leadEnv, body)
      sendJson(res, result.ok ? 202 : 400, result.ok ? { ok: true } : { error: 'bad_request' })
      return
    }

    if (req.method !== 'GET') {
      sendJson(res, 405, { error: 'method_not_allowed' })
      return
    }
    if (!token) {
      sendJson(res, 503, { error: 'not_configured' })
      return
    }

    countriesRequest ??= fetchCountries(token)
    try {
      const countries = await countriesRequest
      sendJson(res, 200, { countries })
    } catch (error) {
      countriesRequest = null
      console.error('[local-api] REST Countries request failed:', error)
      sendJson(res, 502, { error: 'countries_unavailable' })
    }
  }

  const middleware = (req: IncomingMessage, res: ServerResponse, next: Next): void => {
    const pathname = (req.url ?? '/').split('?')[0]
    if (
      pathname !== '/api/leads' &&
      pathname !== '/api/visitors' &&
      pathname !== '/api/pages-view' &&
      pathname !== '/api/countries' &&
      !ASSESSMENT_PATH.test(pathname)
    ) {
      next()
      return
    }
    void handle(req, res, pathname).catch((error: unknown) => {
      console.error('[local-api] Unhandled error:', error)
      if (!res.headersSent) sendJson(res, 500, { error: 'server_error' })
    })
  }

  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
    configResolved(config) {
      if (config.command !== 'serve') return
      if (!(leadEnv.BACKEND_URL && leadEnv.CRM_INTAKE_KEY) && !leadEnv.BITRIX24_WEBHOOK_URL) {
        console.warn(
          '[local-api] CRM intake is not configured (BACKEND_URL + CRM_INTAKE_KEY, or BITRIX24_WEBHOOK_URL); /api/leads will return 503. Set it in .env.local or the build environment.',
        )
      }
      if (!token) {
        console.warn('[local-api] REST_COUNTRY_TOKEN is missing; /api/countries will return 503 (the bundled list is used).')
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  // https://vite.dev/config/
  // VITE_API_TARGET=http://127.0.0.1:8010 points the proxy at a local backend
  // (shell env or `.env.local`, so a fresh `npm run dev` picks it up).
  const env = loadEnv(mode, process.cwd(), '')
  const apiProxy = {
    '/api': {
      target: env.VITE_API_TARGET || process.env.VITE_API_TARGET || 'https://api.v3.emasteryacademy.com',
      changeOrigin: true,
      secure: true,
    },
  }

  // Tunnels used to share the local site (ngrok free URLs change each session,
  // so allow the whole domain). A leading dot matches every subdomain.
  const allowedHosts = ['.ngrok-free.dev', '.ngrok-free.app', '.ngrok.app']

  return {
    // SITE_URL is the canonical origin used in meta tags, JSON-LD, robots and sitemap.
    plugins: [react(), tailwindcss(), localApi(mode), seo(env.SITE_URL || process.env.SITE_URL)],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: { proxy: apiProxy, allowedHosts },
    preview: { proxy: apiProxy, allowedHosts },
  }
})
