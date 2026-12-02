#!/usr/bin/env node
/**
 * Prerender the built SPA into static HTML so crawlers that do not run
 * JavaScript (GPTBot, ClaudeBot, PerplexityBot, link unfurlers) and Google's
 * first indexing pass see the full page text.
 *
 * Runs after `vite build`: serves dist/ with `vite preview`, renders each route
 * in headless Chromium (reduced motion, so animations settle in their final
 * state), and writes the rendered #root into:
 *
 *   dist/index.html    → /
 *   dist/minimal.html  → /minimal   (Pages serves x.html at /x; noindex)
 *   dist/direct.html   → /direct    (noindex)
 *   dist/how.html …    → /how, /ai, /paths, /pricing (indexed topic pages, from src/config/pages.json)
 *
 * main.tsx uses createRoot (not hydrateRoot), so React simply replaces this
 * markup on load and there is no hydration mismatch to worry about.
 *
 * Skip with PRERENDER=0 (e.g. a quick local build without Chromium).
 */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { preview } from 'vite'
import { chromium } from 'playwright'

if (process.env.PRERENDER === '0') {
  console.log('[prerender] skipped (PRERENDER=0)')
  process.exit(0)
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const topicPages = JSON.parse(await readFile(path.join(root, 'src/config/pages.json'), 'utf8')).pages

/** Must match the titles in src/landings/*Landing.tsx (useLandingMeta). */
const ROUTES = [
  { route: '/', file: 'index.html', ready: '#booking', index: true },
  {
    route: '/minimal',
    file: 'minimal.html',
    ready: '#main',
    index: false,
    title: 'ماستري أكاديمي — فريقك يخسر صفقات كانت لك',
    description:
      'نشخّص فجوات فريق المبيعات وخدمة العملاء، وندرّبه 15 دقيقة يومياً، ونقيس الأثر بمؤشرات واضحة. احجز جلسة استشارية.',
  },
  {
    route: '/direct',
    file: 'direct.html',
    ready: '#main',
    index: false,
    title: 'ماستري أكاديمي — احجز جلسة استشارية لفريقك',
    description:
      'احجز جلسة استشارية لفريق المبيعات وخدمة العملاء، واخرج بخطة تدريب واضحة ومؤشرات تقيس الأثر.',
  },
  // Indexed topic pages: own title, description and canonical (src/config/pages.json).
  ...topicPages.map((page) => ({
    route: page.path,
    file: page.file,
    ready: '#booking',
    index: true,
    topic: true,
    label: page.label,
    title: page.title,
    description: page.description,
  })),
]

const ROOT_EMPTY = '<div id="root"></div>'

const escapeAttr = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const escapeText = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;')

const jsonLd = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`

/**
 * Head of an indexed topic page: its own title/description (also og/twitter),
 * canonical, og:url and hreflang on its own URL, the home-only JSON-LD swapped for a
 * BreadcrumbList (+ FAQPage when the page shows questions), and no home hero preload.
 */
function topicHead(template, entry, faq) {
  const siteUrl = template.match(/<link rel="canonical" href="([^"]*?)\/?"/)?.[1] ?? ''
  const url = `${siteUrl}${entry.route}`
  const graph = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: entry.label, item: url },
      ],
    },
  ]
  if (faq.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    })
  }
  const title = escapeAttr(entry.title)
  const description = escapeAttr(entry.description)
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeText(entry.title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${description}$2`)
    .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, `$1${title}$2`)
    .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${description}$2`)
    .replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/, `$1${title}$2`)
    .replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/, `$1${description}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<link rel="alternate" hreflang="[^"]*" href=")[^"]*(")/g, `$1${url}$2`)
    .replace(/\s*<link rel="preload" href="\/assets\/hero\/[^"]*"[^>]*>/g, '')
    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace('</head>', `    ${jsonLd({ '@context': 'https://schema.org', '@graph': graph })}\n  </head>`)
}

/** Per-route <head>: noindex ad routes keep the canonical on `/`. */
function headFor(template, entry, faq = []) {
  if (entry.topic) return topicHead(template, entry, faq)
  if (entry.index) return template
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeText(entry.title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${escapeAttr(entry.description)}$2`)
    .replace(/(<meta name="robots" content=")[^"]*(")/, '$1noindex,follow$2')
    .replace(/\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>/g, '')
    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
}

async function snapshot(browser, origin, entry) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
    locale: 'ar-SA',
  })
  await context.addInitScript(() => {
    window.__PRERENDER__ = true
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))

  // The snapshot only needs the static shell; the app hydrates the live
  // catalog later. Aborting catalog/form API calls keeps a slow or unreachable
  // backend from blocking the render (and avoids loading production data in CI).
  await page.route('**/api/**', (route) => route.abort())

  await page.goto(origin + entry.route, { waitUntil: 'domcontentloaded', timeout: 60_000 })
  await page.waitForSelector(entry.ready, { timeout: 30_000 })

  // Walk down the page so in-view hooks, lazy images and lazy sections mount.
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.8)
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 120))
    }
    window.scrollTo(0, 0)
  })
  await page.waitForFunction(() => !document.querySelector('#root .boot-skeleton'), null, { timeout: 30_000 })
  await page.waitForTimeout(800)

  const html = await page.evaluate(() => {
    // Images outside the first screen keep their alt/size but lose src: the
    // static HTML must not compete with the hero image and the app bundle for
    // bandwidth. React replaces this markup on boot and loads them normally.
    const firstScreen = window.innerHeight * 1.25
    const live = [...document.querySelectorAll('#root img')]
    const keep = new Set(
      live
        .map((img, index) => [index, img.getBoundingClientRect().top + window.scrollY])
        .filter(([, top]) => top < firstScreen)
        .map(([index]) => index),
    )

    const clone = document.getElementById('root').cloneNode(true)
    clone.querySelectorAll('script, .boot-skeleton, .dev-todo').forEach((node) => node.remove())
    clone.querySelectorAll('img').forEach((img, index) => {
      if (keep.has(index) || img.getAttribute('fetchpriority') === 'high') return
      img.removeAttribute('src')
      img.removeAttribute('srcset')
      img.setAttribute('loading', 'lazy')
    })
    clone.querySelectorAll('video').forEach((video) => {
      video.removeAttribute('autoplay')
      video.removeAttribute('poster')
      video.setAttribute('preload', 'none')
      video.querySelectorAll('source').forEach((source) => source.removeAttribute('src'))
    })
    // Embeds (YouTube) would start a megabyte of player code before the app boots; the app mounts them.
    clone.querySelectorAll('iframe').forEach((frame) => frame.remove())
    return clone.innerHTML
  })

  // Questions shown on the page (FAQ accordion, force-mounted in prerender), for FAQPage JSON-LD.
  const faq = await page.evaluate(() =>
    [...document.querySelectorAll('#faq [data-slot="accordion-item"]')]
      .map((item) => ({
        q: item.querySelector('.faq-item__q')?.textContent?.trim() ?? '',
        a: item.querySelector('[data-slot="accordion-content"]')?.textContent?.trim() ?? '',
      }))
      .filter((item) => item.q && item.a),
  )

  await context.close()
  if (errors.length) console.warn(`[prerender] ${entry.route} page errors:\n  ${errors.join('\n  ')}`)
  return { html, faq }
}

async function main() {
  const template = await readFile(path.join(dist, 'index.html'), 'utf8')
  if (!template.includes(ROOT_EMPTY)) {
    throw new Error('dist/index.html has no empty #root (already prerendered?). Run `vite build` first.')
  }

  const server = await preview({ root, logLevel: 'warn', preview: { port: 4318, strictPort: false, open: false } })
  const origin = server.resolvedUrls?.local?.[0]?.replace(/\/$/, '')
  if (!origin) throw new Error('vite preview did not report a local URL')

  const browser = await chromium.launch()
  try {
    for (const entry of ROUTES) {
      const { html, faq } = await snapshot(browser, origin, entry)
      const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      if (text.length < 500) throw new Error(`${entry.route}: only ${text.length} chars of text rendered`)
      const out = headFor(template, entry, faq).replace(ROOT_EMPTY, `<div id="root">${html}</div>`)
      await writeFile(path.join(dist, entry.file), out)
      console.log(`[prerender] ${entry.route.padEnd(9)} → dist/${entry.file} (${Math.round(out.length / 1024)} kB, ${text.length} chars of text)`)
    }
  } finally {
    await browser.close()
    await new Promise((resolve) => server.httpServer.close(resolve))
  }
}

main().catch((error) => {
  console.error('[prerender] failed:', error)
  process.exit(1)
})
