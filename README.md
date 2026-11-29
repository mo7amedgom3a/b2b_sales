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

## Stack

- React 19 + TypeScript, Vite 8, Tailwind v4 (`@tailwindcss/vite`) over the
  Mastery CSS tokens and `.ma-*` classes.
- Motion: `motion`, GSAP/ScrollTrigger, `@number-flow/react`.
- UI primitives: Radix (accordion, tabs, direction), `lucide-react`, recharts.
- Cloudflare Pages Functions in `functions/` (Bitrix proxy, country list).
