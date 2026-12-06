# demo1 — B2B Sales Academy landing page

Vite + React + TypeScript SPA for the Mastery Academy B2B landing page
(ماستري أكاديمي | الأعمال). RTL Arabic, flat Mastery design kit, Cloudflare
Pages deploy.

## Commands

```bash
npm install
npm run dev        # http://localhost:5173 (Vite middleware serves /api/leads and /api/countries)
npm run build      # tsc -b && vite build
npm run lint       # oxlint
npm run preview    # preview the built app with the same local /api middleware
npm run deploy     # build + wrangler pages deploy
npm run sync:countries   # regenerate src/content/countries.ts from REST Countries
```

## Landing routes

- `/` — the main landing page.
- `/minimal` — value-proposition cut: hero, proof, gaps, the Offer curve, the HowOrbit, the AI stage, the success story and the full booking form.
- `/direct` — form-first cut: the booking card in the hero, the Offer curve, the orbit, the AI stage, proof, the success story and a closing CTA.

The path switch lives in `src/App.tsx`; `public/_redirects` rewrites the two routes to `index.html` on Cloudflare Pages. The pages live in `src/landings/` and reuse the main sections' animations (Offer, HowOrbit, AI, SuccessStory patterns) and the existing Mastery tokens/fonts.

## Booking form

`src/sections/Booking.tsx` renders the B2B lead form. It posts to `/api/leads`
(`functions/api/leads.ts`), which maps the payload to a Bitrix24 lead with
`crm.lead.add`. The webhook and the REST Countries token stay in the Pages
environment and never reach the browser.

| Form field | Bitrix24 lead field |
| --- | --- |
| اسم الشركة | `TITLE`, `COMPANY_TITLE` |
| الاسم الكامل للمسؤول | `NAME` + `LAST_NAME` (Arabic compound names keep two tokens) |
| رقم الهاتف | `PHONE` (`WORK`) |
| البريد الإلكتروني للعمل | `EMAIL` (`WORK`) |
| عدد الموظفين | `UF_CRM_1762884821` enum + `UF_CRM_1763654826992` label |
| عدد موظفي المبيعات | `COMMENTS` (the CRM has no dedicated field) |
| الدولة | `ADDRESS_COUNTRY`, `ADDRESS_COUNTRY_CODE`; also `UF_CRM_1762887230142` for SA/BH/QA |
| الموقع الإلكتروني | `WEB` (`OTHER`) |

The country combobox uses the generated `src/content/countries.ts` fallback
(250 countries, Arabic + English names) and refreshes from `/api/countries`
(REST Countries v5, cached at the edge for 24 h). The endpoint has a honeypot
and a same-origin check; add a Cloudflare rate-limit rule if spam appears.

### Environment variables

| Name | Read by | Purpose |
| --- | --- | --- |
| `BITRIX24_WEBHOOK_URL` | `functions/api/leads.ts` | Bitrix24 incoming webhook |
| `REST_COUNTRY_TOKEN` | `functions/api/countries.ts` | REST Countries v5 token |

Local development:

```bash
cp .env.example .env.local   # then fill both values
npm run dev
```

`npm run dev` and `npm run preview` run the same handlers through the local
middleware in `vite.config.ts`, so no Wrangler instance is needed.

Production (Cloudflare Pages), either set them in the project under
**Settings → Environment variables**, or:

```bash
npx wrangler pages secret put BITRIX24_WEBHOOK_URL --project-name mastery-b2b-sales
npx wrangler pages secret put REST_COUNTRY_TOKEN --project-name mastery-b2b-sales
```

Never prefix these with `VITE_` (that would inline them into the client bundle)
and never commit `.env.local` / `.dev.vars`.

To refresh the bundled country list after a data change:

```bash
npm run sync:countries   # reads REST_COUNTRY_TOKEN from the environment or .env.local
```

## SEO, GEO and Lighthouse

`npm run build` = `tsc -b` → `vite build` → `scripts/prerender.mjs`.

- **Site URL.** `SITE_URL` (env or `.env.local`, default `https://business.sales.emasteryacademy.com`) is the canonical origin. `scripts/seo-plugin.ts` fills `%SITE_URL%` in `index.html`, and emits `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt` and `/.well-known/ard.json`. CI reads the repo variable `SITE_URL`. Changing domain = set that variable + add the Pages custom domain.
- **Prerender.** The SPA is rendered in headless Chromium (Playwright, reduced motion) and the rendered `#root` is written into `dist/index.html`, `dist/minimal.html` and `dist/direct.html`. Crawlers that do not run JS (GPTBot, ClaudeBot, PerplexityBot, unfurlers) get the full text. `main.tsx` still uses `createRoot`, so React replaces the markup on boot. Images below the first screen and YouTube embeds are stripped from the snapshot so they do not compete with the hero. `src/lib/prerender.ts` (`isPrerender`) renders deferred content (lazy sections, closed FAQ answers) during the snapshot only. `PRERENDER=0 npm run build` skips it.
- **Structured data.** One JSON-LD `@graph` (EducationalOrganization, WebSite, WebPage, Service + OfferCatalog from `pricing`, FAQPage from `faq`), all built from `src/content/ar.ts`. Add social profile URLs to `SAME_AS` in `scripts/seo-plugin.ts`.
- **Indexing rules.** `/` is indexable and the only sitemap entry. `/minimal` and `/direct` are `noindex,follow` with the canonical on `/`. `public/_headers` sends `X-Robots-Tag: noindex` on every `*.pages.dev` host.
- **AI agents.** `robots.txt` names and allows the AI crawlers; `llms.txt` / `llms-full.txt` give a Markdown version of the page; `/.well-known/ard.json` (Agentic Resource Discovery) points at it; the booking forms carry WebMCP `toolname`/`tooldescription`.
- **Share image.** `public/og/og-ar.jpg` and `public/apple-touch-icon.png` are rendered from `scripts/og/*.html` by `npm run og:render`; commit the outputs.

```bash
npm run seo:validate     # static checks on dist/ (canonical, h1, JSON-LD, robots, sitemap, prerendered text)
npm run seo:lighthouse   # Lighthouse CI on /, /minimal, /direct (mobile, devtools throttling, 3 runs)
npm run seo:check        # build + both
```

Lighthouse gates (`lighthouserc.cjs`): SEO ≥ 95 on `/`, accessibility ≥ 90 everywhere (errors); performance, best practices, LCP and CLS warn. Reports land in `.lighthouseci/reports` (CI uploads them as an artifact).

### Launch checklist

1. Add the custom domain to Pages, set the `SITE_URL` repo variable, redeploy. Redirect other hosts (apex/www) to the canonical one.
2. Google Search Console and Bing Webmaster Tools: verify the domain (DNS TXT), submit `/sitemap.xml`, request indexing of `/`.
3. Check the live URL in the Rich Results Test and validator.schema.org.
4. Cloudflare → AI Crawl Control / Bot Fight Mode: make sure the AI crawlers allowed in `robots.txt` are not blocked at the edge.
5. `curl -I https://<project>.pages.dev/` shows `X-Robots-Tag: noindex`; `curl -A GPTBot https://<domain>/ | grep 'أكاديمية'` returns page text.

## Stack

- React 19 + TypeScript, Vite 8, Tailwind v4 (`@tailwindcss/vite`) over the
  Mastery CSS tokens and `.ma-*` classes.
- Motion: `motion`, GSAP/ScrollTrigger, `@number-flow/react`.
- UI primitives: Radix (accordion, tabs, direction), `lucide-react`, recharts.
- Cloudflare Pages Functions in `functions/` (Bitrix proxy, country list).
