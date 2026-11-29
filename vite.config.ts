import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import type { Plugin } from 'vite'
import { createBitrixLead } from './functions/_lib/bitrix.ts'
import { fetchCountries } from './functions/_lib/countries.ts'
import type { CountryRecord } from './functions/_lib/countries.ts'

type Next = (error?: unknown) => void

const MAX_BODY = 20_000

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

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    const buffer = typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer)
    size += buffer.length
    if (size > MAX_BODY) throw new Error('PAYLOAD_TOO_LARGE')
    chunks.push(buffer)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

/**
 * Local stand-in for the Pages Functions in `functions/api/`.
 *
 * `npm run dev` / `npm run preview` keep working without Wrangler: this
 * middleware serves `/api/leads` and `/api/countries` with the same handlers and
 * reads the secrets from `.env.local`. Everything else under `/api` still goes
 * to the catalog API through the proxy below.
 */
function localApi(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), '')
  const webhook = env.BITRIX24_WEBHOOK_URL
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
      if (!webhook) {
        sendJson(res, 503, { error: 'not_configured' })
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

      try {
        const lead = await createBitrixLead(webhook, body)
        sendJson(res, 200, { ok: true, ...(lead.id ? { id: lead.id } : {}) })
      } catch (error) {
        if (error instanceof Error && error.message === 'INVALID_BOOKING') {
          sendJson(res, 400, { error: 'bad_request' })
          return
        }
        console.error('[local-api] Bitrix24 lead creation failed:', error)
        sendJson(res, 502, { error: 'crm_unavailable' })
      }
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
    if (pathname !== '/api/leads' && pathname !== '/api/countries') {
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
      if (!webhook) {
        console.warn('[local-api] BITRIX24_WEBHOOK_URL is missing; /api/leads will return 503. Add it to .env.local.')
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
    plugins: [react(), tailwindcss(), localApi(mode)],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: { proxy: apiProxy, allowedHosts },
    preview: { proxy: apiProxy, allowedHosts },
  }
})
