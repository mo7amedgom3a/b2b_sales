/**
 * Build-time SEO for the landing page.
 *
 * - `%SITE_URL%` in index.html becomes the canonical origin (env `SITE_URL`).
 * - The JSON-LD graph (Organization, WebSite, WebPage, Service, FAQPage) is
 *   built from `src/content/ar.ts`, so the copy has one source of truth.
 * - robots.txt, sitemap.xml, llms.txt and llms-full.txt are emitted into dist.
 *
 * Routes that exist for ads only (`/minimal`, `/direct`) are noindexed by
 * scripts/prerender.mjs and public/_headers, and are left out of the sitemap.
 */
import type { Plugin } from 'vite'
import * as ar from '../src/content/ar.ts'
import { topicPages } from '../src/config/pages.ts'

export const DEFAULT_SITE_URL = 'https://business.sales.emasteryacademy.com'

/** Public profiles for Organization.sameAs. Add them as they are confirmed. */
const SAME_AS: string[] = []

/** AI crawlers we explicitly welcome (search, answer and training bots). */
const AI_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
  'CCBot',
  'meta-externalagent',
  'DuckAssistBot',
  'MistralAI-User',
]

const GCC = ['SA', 'AE', 'KW', 'QA', 'BH', 'OM']

export const PAGE_TITLE = `${ar.site.name} — ${ar.hero.title} الأكثر احترافية`

export function normalizeSiteUrl(raw: string | undefined): string {
  const value = (raw ?? '').trim() || DEFAULT_SITE_URL
  return value.replace(/\/+$/, '')
}

export function buildJsonLd(siteUrl: string) {
  const home = `${siteUrl}/`
  const orgId = `${siteUrl}/#organization`
  const plans = ar.pricing.plans.map((plan) => ({
    '@type': 'Offer',
    name: `باقة ${plan.name} (${plan.team})`,
    price: plan.price,
    priceCurrency: 'SAR',
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: plan.price,
      priceCurrency: 'SAR',
      unitText: 'للموظف شهرياً، التزام سنوي',
      valueAddedTaxIncluded: false,
    },
    description: plan.features
      .filter((feature) => feature.included)
      .map((feature) => feature.label)
      .join('، '),
    url: `${siteUrl}/pricing`,
  }))

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'EducationalOrganization',
        '@id': orgId,
        name: ar.site.name,
        alternateName: ['Mastery Academy for Business', 'Mastery Academy', ar.site.shortName],
        url: home,
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/assets/logos/ma-logo-coral-ink.svg`,
        },
        image: `${siteUrl}/og/og-ar.jpg`,
        description:
          'أكاديمية المبيعات وخدمة العملاء: مسارات تدريبية مستمرة لفرق المبيعات وخدمة العملاء والموارد البشرية، مدعومة بخبراء من الميدان وكوتش ذكاء اصطناعي ولوحة مؤشرات. Mastery Academy for Business trains B2B sales, customer service and HR teams in Saudi Arabia and the GCC.',
        telephone: '+966500514343',
        areaServed: GCC.map((code) => ({ '@type': 'Country', name: code })),
        knowsLanguage: ['ar', 'en'],
        hasCredential: ar.accreditations.map((item) => ({
          '@type': 'EducationalOccupationalCredential',
          name: item.name,
          recognizedBy: { '@type': 'Organization', name: item.short },
        })),
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'sales',
          telephone: '+966500514343',
          areaServed: GCC,
          availableLanguage: ['Arabic', 'English'],
        },
        ...(SAME_AS.length ? { sameAs: SAME_AS } : {}),
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: home,
        name: ar.site.name,
        alternateName: 'Mastery Academy for Business',
        inLanguage: 'ar',
        publisher: { '@id': orgId },
      },
      {
        '@type': 'WebPage',
        '@id': `${home}#webpage`,
        url: home,
        name: PAGE_TITLE,
        inLanguage: 'ar',
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${siteUrl}/#service` },
        primaryImageOfPage: `${siteUrl}/og/og-ar.jpg`,
        dateModified: new Date().toISOString().slice(0, 10),
      },
      {
        '@type': 'Service',
        '@id': `${siteUrl}/#service`,
        name: ar.hero.title,
        serviceType: 'تدريب فرق المبيعات وخدمة العملاء والموارد البشرية للشركات (B2B sales and customer service training)',
        provider: { '@id': orgId },
        areaServed: GCC,
        audience: { '@type': 'BusinessAudience', audienceType: 'فرق المبيعات وخدمة العملاء والموارد البشرية' },
        description: ar.offer.pillars.map((pillar) => `${pillar.title}: ${pillar.body}`).join(' '),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: ar.pricing.title,
          itemListElement: plans,
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${home}#faq`,
        inLanguage: 'ar',
        mainEntity: ar.faq.items.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ],
  }
}

export function buildRobots(siteUrl: string): string {
  const lines = ['# Search engines', 'User-agent: *', 'Allow: /', 'Disallow: /api/', '']
  lines.push('# AI assistants and answer engines are welcome to read and cite this site.')
  for (const bot of AI_BOTS) lines.push(`User-agent: ${bot}`)
  lines.push('Allow: /', 'Disallow: /api/', '')
  lines.push(`Sitemap: ${siteUrl}/sitemap.xml`, '')
  return lines.join('\n')
}

/** Home + the indexed topic pages (src/config/pages.json); the ad routes stay out. */
export function buildSitemap(siteUrl: string): string {
  const today = new Date().toISOString().slice(0, 10)
  // Single assessments are published from the dashboard; crawlers reach them from the list page.
  const urls = ['/', ...topicPages.map((page) => page.path), '/assessments'].map((route) => {
    const loc = `${siteUrl}${route}`
    return `  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="ar" href="${loc}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${loc}" />
  </url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`
}

const bullets = (items: readonly string[]) => items.map((item) => `- ${item}`).join('\n')

function aboutBlock(siteUrl: string): string {
  return `# ${ar.site.name} (Mastery Academy for Business)

> ${ar.hero.title}: مسار تدريبي مستمر لفرق المبيعات وخدمة العملاء والموارد البشرية في السعودية والخليج، مبني على تشخيص فجوات الفريق، مع خبراء من الميدان وكوتش ذكاء اصطناعي ولوحة مؤشرات.
> English: Mastery Academy for Business is a Saudi-based B2B training academy for sales, customer-service and HR teams. It diagnoses each team's skill gaps, builds a custom learning path, trains with field experts and an AI role-play coach, and reports progress on a live dashboard. Arabic-first; companies of 10+ employees.

- الموقع: ${siteUrl}/
- حجز جلسة استشارية: ${siteUrl}/#booking
- الهاتف: ${ar.site.phoneNumber}
- الاعتمادات: ${ar.accreditations.map((item) => `${item.name} (${item.short})`).join('، ')}
- أرقام: ${ar.stats.map((stat) => `${stat.value.toLocaleString('en-US')}${'prefix' in stat ? stat.prefix : ''} ${stat.label}`).join('، ')}`
}

export function buildLlmsTxt(siteUrl: string): string {
  return `${aboutBlock(siteUrl)}

## الصفحات

- [الصفحة الرئيسية](${siteUrl}/): العرض الكامل، المنهجية، الباقات والأسئلة الشائعة.
${topicPages.map((page) => `- [${page.label}](${siteUrl}${page.path}): ${page.description}`).join('\n')}
- [النص الكامل للصفحة](${siteUrl}/llms-full.txt): نسخة Markdown من كل محتوى الصفحة، مناسبة للوكلاء والمساعدات الذكية.

## الباقات (ريال سعودي للموظف شهرياً، التزام سنوي، غير شامل الضريبة)

${bullets(ar.pricing.plans.map((plan) => `${plan.name} — ${plan.team}: ${plan.price} ريال`))}

## Optional

- [الأسئلة الشائعة](${siteUrl}/#faq)
- [الباقات](${siteUrl}/pricing)
`
}

export function buildLlmsFull(siteUrl: string): string {
  const sections: string[] = [aboutBlock(siteUrl)]

  sections.push(`## المشكلة التي نحلها\n\n${ar.gaps.body}\n\n${ar.gaps.groups
    .map((group) => `### ${group.label}\n\n${bullets(group.cards.map((card) => `**${card.title}** — ${card.body}`))}`)
    .join('\n\n')}\n\n### ${ar.gaps.turnover.label}\n\n**${ar.gaps.turnover.title}** — ${ar.gaps.turnover.body}`)

  sections.push(
    `## ${ar.offer.title}\n\n${ar.offer.lead}\n\n${bullets(
      ar.offer.pillars.map((pillar) => `**${pillar.title}** (${pillar.metric} ${pillar.metricLabel}): ${pillar.body}`),
    )}`,
  )

  sections.push(
    `## ${ar.how.title}\n\n${ar.how.lead}\n\n${ar.how.steps
      .map((step) => `${step.num}. **${step.title}** — ${step.body} النتيجة: ${step.output}`)
      .join('\n')}`,
  )

  sections.push(
    `## ${ar.paths.title}\n\n${ar.paths.lead}\n\n${bullets(
      ar.paths.dimensions.map((dimension) => `**${dimension.label}**: ${dimension.options.join('، ')}`),
    )}`,
  )

  sections.push(
    `## ${ar.ai.title}\n\n${ar.ai.lead}\n\n${bullets(
      ar.ai.tabs.map((tab) => `**${tab.label}** — ${tab.short}`),
    )}\n\nالمساعدات المدعومة عبر MCP: ${ar.ai.models.map((model) => model.name).join('، ')}. ${ar.ai.extra}`,
  )

  sections.push(
    `## قصة نجاح: ${ar.story.title}\n\n**التحدي:** ${ar.story.challenge}\n\n${bullets(
      ar.story.rows.map(([skill, method]) => `${skill}: ${method}`),
    )}\n\n**النتائج:** ${ar.story.results.map((result) => `${result.value} ${result.label}`).join('، ')}\n\n> ${ar.story.quote}`,
  )

  sections.push(
    `## ${ar.pricing.title}\n\n${ar.pricing.lead}\n\n${ar.pricing.plans
      .map(
        (plan) =>
          `### ${plan.name} — ${plan.team}\n\n${plan.price} ريال للموظف شهرياً (التزام سنوي)${plan.save ? ` · ${plan.save}` : ''}\n\n${bullets(
            plan.features.filter((feature) => feature.included).map((feature) => feature.label),
          )}`,
      )
      .join('\n\n')}\n\n### ${ar.pricing.addonsTitle}\n\n${ar.pricing.addonsLead}\n\n${bullets(
      ar.pricing.addons.map((addon) => `**${addon.title}** — ${addon.body}`),
    )}`,
  )

  sections.push(
    `## ${ar.faq.title}\n\n${ar.faq.items.map((item) => `### ${item.q}\n\n${item.a}`).join('\n\n')}`,
  )

  sections.push(
    `## ${ar.booking.eyebrow}\n\n${ar.booking.lead}\n\n${bullets(ar.booking.outcomes)}\n\nاحجز من ${siteUrl}/#booking — ${ar.booking.note}`,
  )

  return `${sections.join('\n\n')}\n`
}

/**
 * Agentic Resource Discovery manifest (/.well-known/ard.json, spec v0.91):
 * points agents at the Markdown version of the site. Entries need
 * identifier (urn:air:<publisher>:<namespace>:<name>), displayName, type and url.
 */
export function buildArd(siteUrl: string) {
  const publisher = new URL(siteUrl).hostname.replace(/^www\./, '')
  return {
    entries: [
      {
        identifier: `urn:air:${publisher}:site:b2b-sales-academy`,
        displayName: 'Mastery Academy for Business — B2B sales & customer-service training',
        type: 'text/markdown',
        url: `${siteUrl}/llms-full.txt`,
        description:
          'Full Arabic text of the Mastery Academy for Business landing page (with English summaries): method, learning paths, AI coach, pricing per employee, FAQ and how to book a free diagnosis session.',
        tags: ['sales training', 'customer service training', 'corporate training', 'Saudi Arabia', 'GCC', 'Arabic'],
        representativeQueries: [
          'Which company trains B2B sales teams in Saudi Arabia in Arabic?',
          'How much does Mastery Academy charge per employee for sales training?',
          'كيف أدرب فريق المبيعات وخدمة العملاء في شركتي؟',
          'Does Mastery Academy help with training disclosure on the Qiwa platform?',
        ],
        updatedAt: new Date().toISOString(),
      },
    ],
  }
}

export function seo(rawSiteUrl: string | undefined): Plugin {
  const siteUrl = normalizeSiteUrl(rawSiteUrl)
  return {
    name: 'mastery-seo',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const jsonLd = JSON.stringify(buildJsonLd(siteUrl)).replace(/</g, '\\u003c')
        return html
          .replaceAll('%SITE_URL%', siteUrl)
          .replace('<!--seo:jsonld-->', `<script type="application/ld+json">${jsonLd}</script>`)
      },
    },
    generateBundle() {
      const files: Record<string, string> = {
        'robots.txt': buildRobots(siteUrl),
        'sitemap.xml': buildSitemap(siteUrl),
        'llms.txt': buildLlmsTxt(siteUrl),
        'llms-full.txt': buildLlmsFull(siteUrl),
        '.well-known/ard.json': `${JSON.stringify(buildArd(siteUrl), null, 2)}\n`,
      }
      for (const [fileName, source] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source })
      }
    },
  }
}
