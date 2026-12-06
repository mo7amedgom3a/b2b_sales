#!/usr/bin/env node
/**
 * Static checks on the built dist/ (run after `npm run build`):
 * crawler files point at SITE_URL, JSON-LD parses, each page has one h1 and
 * one canonical, the indexable page has real text, ad routes are noindex.
 *
 *   npm run seo:validate
 */
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist')
const topicPages = JSON.parse(
  await readFile(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/config/pages.json'), 'utf8'),
).pages
const siteUrl = (process.env.SITE_URL || 'https://business.sales.emasteryacademy.com').trim().replace(/\/+$/, '')
const failures = []
const check = (ok, message) => {
  if (!ok) failures.push(message)
  console.log(`${ok ? '✓' : '✗'} ${message}`)
}
const read = (file) => readFile(path.join(dist, file), 'utf8')
const count = (text, pattern) => (text.match(pattern) ?? []).length
const visibleText = (html) =>
  html
    .slice(html.indexOf('<div id="root">'))
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const robots = await read('robots.txt')
check(robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`), `robots.txt points to ${siteUrl}/sitemap.xml`)
check(!/^Disallow:\s*\/\s*$/m.test(robots), 'robots.txt does not block the whole site')
for (const bot of ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) {
  check(robots.includes(`User-agent: ${bot}`), `robots.txt names ${bot}`)
}

const sitemap = await read('sitemap.xml')
check(sitemap.includes(`<loc>${siteUrl}/</loc>`), 'sitemap.xml lists the home page on SITE_URL')
check(!/minimal|direct/.test(sitemap), 'sitemap.xml leaves out the noindex routes')
for (const page of topicPages) {
  check(sitemap.includes(`<loc>${siteUrl}${page.path}</loc>`), `sitemap.xml lists ${page.path}`)
}

for (const file of ['llms.txt', 'llms-full.txt']) {
  const text = await read(file)
  check(text.startsWith('# ') && text.includes(siteUrl), `${file} has a title and links to SITE_URL`)
}
const llms = await read('llms.txt')
for (const page of topicPages) check(llms.includes(`${siteUrl}${page.path})`), `llms.txt links ${page.path}`)

const pages = [
  { file: 'index.html', indexable: true, canonical: `${siteUrl}/`, faq: true, minText: 5000 },
  { file: 'minimal.html', indexable: false, canonical: `${siteUrl}/`, minText: 2000 },
  { file: 'direct.html', indexable: false, canonical: `${siteUrl}/`, minText: 2000 },
  // Topic pages: indexed on their own URL; FAQPage only where the page shows questions.
  ...topicPages.map((page) => ({
    file: page.file,
    indexable: true,
    canonical: `${siteUrl}${page.path}`,
    faq: page.key === 'pricing',
    minText: 2000,
  })),
]
for (const { file, indexable, canonical, faq, minText } of pages) {
  const html = await read(file)
  check(!html.includes('%SITE_URL%'), `${file}: no unreplaced %SITE_URL%`)
  check(count(html, /<link rel="canonical"/g) === 1, `${file}: exactly one canonical`)
  check(html.includes(`<link rel="canonical" href="${canonical}"`), `${file}: canonical is ${canonical}`)
  check(count(html, /<h1[\s>]/g) === 1, `${file}: exactly one <h1>`)
  check(!/TODO ·|dev-todo/.test(html), `${file}: no dev TODO markers`)
  const text = visibleText(html)
  check(text.length > minText, `${file}: prerendered text (${text.length} chars)`)
  const robotsMeta = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? ''
  check(indexable ? !robotsMeta.includes('noindex') : robotsMeta.includes('noindex'), `${file}: robots meta "${robotsMeta}"`)

  for (const [index, block] of [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].entries()) {
    try {
      const data = JSON.parse(block[1])
      const types = (data['@graph'] ?? [data]).map((node) => node['@type']).join(', ')
      check(true, `${file}: JSON-LD #${index + 1} parses (${types})`)
    } catch (error) {
      check(false, `${file}: JSON-LD #${index + 1} parses (${error.message})`)
    }
  }
  if (faq) check(html.includes('"FAQPage"'), `${file}: has FAQPage JSON-LD`)
}

if (failures.length) {
  console.error(`\n${failures.length} SEO check(s) failed.`)
  process.exit(1)
}
console.log('\nAll SEO checks passed.')
