import type { PricingRules } from './pricing'
import type { Answers, FormDoc } from './needs/logic'

export const HASH_RE = /^[A-Za-z0-9]{12}$/

export type Rep = {
  name: string
  title?: string | null
  phone?: string | null
  whatsapp?: string | null
  email?: string | null
  /** Card heading in place of «{title} المسؤول عن حسابكم» (set per page in the dashboard). */
  label?: string | null
  /** https://… or a site path such as /team/ebrahim-hegazi.webp */
  photo_url?: string | null
}
export type Phase = { key: string; title: string; en: string; start: string; end: string }
export type PageKind = 'offer' | 'onboarding' | 'needs'
/** The company's own style, blended with ours (brand.ts). Colours are #RRGGBB or null. */
export type Brand = {
  company: string | null
  primary: string | null
  accent: string | null
  ink: string | null
  on_primary: string | null
  font: string
  logo_url: string | null
  website: string | null
}
export type NeedsCopy = {
  hero_title: string
  hero_subtitle: string
  intro: string
  estimated_minutes: string
  privacy: string
  thanks_title: string
  thanks: string
}
export type NeedsResponse = {
  answers: Answers
  current_step: string | null
  status: 'new' | 'draft' | 'submitted'
  revision: number
  submitted_at: string | null
}
export type NeedsBlock = { form: FormDoc; copy: NeedsCopy; response: NeedsResponse }

export type CompanyPage = {
  kind: PageKind
  hash: string
  slug: string
  company: string
  contact_name: string | null
  quote_number: string | null
  issued_at: string | null
  valid_until: string | null
  rep: Rep | null
  offer: { users: number; years: number; rep_discount_pct: number }
  rules: PricingRules
  /** Always null today: the catalog comes from the public /b2b/overview (loadOverview). */
  catalog: unknown
  onboarding: {
    won_at: string
    phases: Phase[]
    template_url: string
    cs: { name: string; email?: string | null; whatsapp?: string | null } | null
  } | null
  /** Every kind (null when the page has no brand yet). */
  brand?: Brand | null
  /** Needs pages only. */
  needs?: NeedsBlock | null
}

export type LoadResult = { ok: true; page: CompanyPage } | { ok: false; reason: 'not_found' | 'error' }

export async function loadCompanyPage(hash: string): Promise<LoadResult> {
  if (import.meta.env.DEV) {
    const fixture = hash === 'DEMO00000003' || hash === 'DEMO00000004' ? await devNeedsFixture(hash === 'DEMO00000004') : devFixture(hash)
    if (fixture) return { ok: true, page: fixture }
  }
  try {
    const res = await fetch(`/api/v1/crm/pages/${encodeURIComponent(hash)}`, { headers: { Accept: 'application/json' } })
    if (res.status === 404) return { ok: false, reason: 'not_found' }
    if (!res.ok) return { ok: false, reason: 'error' }
    return { ok: true, page: (await res.json()) as CompanyPage }
  } catch {
    return { ok: false, reason: 'error' }
  }
}

/** Best-effort "the customer opened the page" beacon (functions/api/pages-view.ts). */
export function reportView(hash: string): void {
  if (import.meta.env.DEV && hash.startsWith('DEMO')) return
  const body = JSON.stringify({ hash })
  try {
    if (navigator.sendBeacon?.(`/api/pages-view`, new Blob([body], { type: 'application/json' }))) return
  } catch {
    /* fall through */
  }
  void fetch('/api/pages-view', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(
    () => undefined,
  )
}

export type OverviewStat = { key: string; label: string; value: number; suffix: string | null }
export type Overview = { stats: OverviewStat[]; categories: { name: string; program_count: number }[] }

/** The public B2B catalog overview (same data as the landing's library section); null on failure. */
export async function loadOverview(devSample = false): Promise<Overview | null> {
  try {
    const res = await fetch('/api/v1/b2b/overview', { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(String(res.status))
    const data = (await res.json()) as Partial<Overview>
    const stats = (data.stats ?? []).filter((s) => typeof s?.value === 'number' && s.value > 0)
    const categories = (data.categories ?? []).filter((c) => c?.name && c.program_count > 0)
    if (!stats.length && !categories.length) return devSample ? DEV_OVERVIEW : null
    return { stats, categories }
  } catch {
    return import.meta.env.DEV && devSample ? DEV_OVERVIEW : null
  }
}

const DEV_OVERVIEW: Overview = {
  stats: [
    { key: 'programs', label: 'برنامج تدريبي', value: 195, suffix: '+' },
    { key: 'categories', label: 'مجال تدريبي', value: 13, suffix: null },
    { key: 'lessons', label: 'درس تدريبي', value: 1488, suffix: '+' },
    { key: 'companies', label: 'شركة تثق بنا', value: 39, suffix: '+' },
  ],
  categories: [
    { name: 'الادارة والأعمال', program_count: 42 },
    { name: 'التسويق المتكامل', program_count: 24 },
    { name: 'الموارد البشرية والتدريب', program_count: 22 },
    { name: 'المبيعات وخدمة العملاء', program_count: 5 },
  ],
}

// ------------------------------------------------------------------ dev fixture (npm run dev only)

const DEV_RULES: PricingRules = {
  currency: 'SAR',
  unit_price: 1188,
  vat_pct: 15,
  min_users: 5,
  max_users: 500,
  tiers: [
    { min: 5, pct: 15 },
    { min: 15, pct: 20 },
    { min: 50, pct: 25 },
    { min: 100, pct: 30 },
  ],
  years: [
    { years: 1, pct: 0 },
    { years: 2, pct: 5 },
    { years: 3, pct: 10 },
  ],
  max_discount_pct: 40,
  rep_max_pct: 10,
}

function devFixture(hash: string): CompanyPage | null {
  if (hash !== 'DEMO00000001' && hash !== 'DEMO00000002') return null
  const offer = hash === 'DEMO00000001'
  const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10)
  return {
    kind: offer ? 'offer' : 'onboarding',
    hash,
    slug: 'high-precision-labs',
    company: 'مختبرات الدقة العالية',
    contact_name: 'أحمد',
    quote_number: '4111',
    issued_at: '2026-11-29',
    valid_until: offer ? new Date(Date.now() + 3 * 86_400_000 + 5 * 3_600_000).toISOString() : null,
    rep: { name: 'ابراهيم حجازي', title: 'خبير المبيعات', phone: '+966500000000', whatsapp: '966500000000', email: 'business@emasteryacademy.com' },
    offer: { users: 15, years: 1, rep_discount_pct: offer ? 0 : 0 },
    rules: DEV_RULES,
    catalog: null,
    onboarding: offer
      ? null
      : {
          won_at: inDays(-4),
          phases: [
            { key: 'contracting', title: 'التعاقد والاعتماد', en: 'Contracting & Service Agreement', start: inDays(-4), end: inDays(-4) },
            { key: 'tna', title: 'تحليل الاحتياج التدريبي', en: 'Training Needs Analysis - TNA', start: inDays(-3), end: inDays(3) },
            { key: 'design', title: 'تصميم الخطة التدريبية', en: 'Training Plan Design', start: inDays(4), end: inDays(6) },
            { key: 'launch', title: 'التفعيل المباشر والإشراف', en: 'Platform Launch & Management', start: inDays(8), end: inDays(11) },
            { key: 'review', title: 'التقييم والمتابعة المستمرة', en: 'Review & Recognition', start: inDays(38), end: inDays(361) },
          ],
          template_url: '/onboarding/mastery-onboarding-data-template.xlsx',
          cs: { name: 'فريق نجاح العملاء', email: 'business@emasteryacademy.com', whatsapp: '966500000000' },
        },
  }
}

/** Needs page sample with SASCO's colours and the full default form (npm run dev, /sasco/DEMO00000003/needs;
 * DEMO00000004 = already submitted, the landing with the «sent» note). */
async function devNeedsFixture(submitted = false): Promise<CompanyPage> {
  const { default: vectors } = await import('./needs/needs.vectors.json')
  return {
    ...(devFixture('DEMO00000001') as CompanyPage),
    kind: 'needs',
    hash: submitted ? 'DEMO00000004' : 'DEMO00000003',
    rep: {
      name: 'ابراهيم حجازي',
      title: 'مدير العمليات',
      label: 'تواصل مع مدير العمليات في ماستري',
      email: 'business@emasteryacademy.com',
      phone: null,
      whatsapp: null,
      photo_url: '/team/ebrahim-hegazi.webp',
    },
    slug: 'sasco',
    company: 'ساسكو',
    valid_until: null,
    brand: {
      company: 'الشركة السعودية لخدمات السيارات والمعدات (ساسكو)',
      primary: '#009DA0',
      accent: '#00838C',
      ink: '#0E1020',
      on_primary: '#101828',
      font: 'ibm-plex-arabic',
      logo_url: null,
      website: 'https://www.sasco.com.sa/',
    },
    needs: {
      form: vectors.doc as FormDoc,
      copy: {
        hero_title: 'نموذج تحليل الاحتياج',
        hero_subtitle: 'منصة التعلم الإلكتروني • المحتوى التدريبي • مركز التقييم',
        intro:
          'يهدف هذا النموذج إلى فهم الوضع الحالي لمنظومة التدريب في شركتكم وتحديد متطلباتكم من منصة التعلم والمحتوى وأدوات التقييم بدقة، حتى نقدّم لكم حلاً مُصمَّماً على احتياجكم الفعلي، لا حلاً عاماً.',
        estimated_minutes: '15 – 20',
        privacy: 'تُستخدم المعلومات حصراً لإعداد العرض الفني والمالي، ولا تُشارك مع أي طرف آخر.',
        thanks_title: 'شكراً لوقتكم',
        thanks: 'سيتواصل معكم فريق ماستري أكاديمي لمراجعة الإجابات معاً وتقديم التصور المقترح للمنصة والمحتوى وأدوات التقييم.',
      },
      response: { answers: {}, current_step: null, status: submitted ? 'submitted' : 'new', revision: submitted ? 1 : 0, submitted_at: null },
    },
  }
}
