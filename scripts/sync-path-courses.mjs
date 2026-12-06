#!/usr/bin/env node
/**
 * Regenerates `src/content/pathCourses.json`: for every option of every «المسارات»
 * dimension (competency, sector, level, sales environment) a ranked pool of real
 * programs from the B2B library, so the path builder can compose a list that
 * changes with each pick and the page itself never calls the API. Run:
 *
 *   npm run sync:paths
 *
 * Source: production API by default; `PATHS_API_BASE=http://127.0.0.1:8010`
 * points it at a local backend. The whole B2B catalogue is read once and every
 * program is scored against the keyword rules below (title match first, then the
 * short description, the program's category, and a nudge towards sales and
 * service courses with a trainer).
 */
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { paths } from '../src/content/ar.ts'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const API = (process.env.PATHS_API_BASE ?? 'https://api.v3.emasteryacademy.com').replace(/\/$/, '')
const OUT = resolve(ROOT, 'src/content/pathCourses.json')
/** Best programs kept per option (the builder shows one or two of them, /paths shows three). */
const POOL = 8
/** Most programs kept per option once the cross-dimension matches are added. */
const CAP = 20
const PAGE = 48

/**
 * Keyword rules per option label (the labels in `paths.dimensions`, ar.ts).
 * `re`: matched against the title (strong) and short description (weak);
 * `cat`: a B2B category that counts as a match; `not`: titles/categories to skip.
 */
const RULES = {
  competency: {
    'التنقيب والتأهيل': { re: /تنقيب|التنقيب|العملاء المحتملين|اكتشاف عملاء|اكتشاف العملاء|توليد العملاء|تأهيل العملاء/ },
    'المحادثات البيعية': { re: /المحادثة البيعية|المقابلة البيعية|العرض البيعي|العملية البيعية|مهارات البيع|المهارات البيعية|مهارات بيعية|الإقناع|فن البيع|البائع/ },
    'إدارة الاعتراضات': { re: /اعتراض/ },
    'التفاوض': { re: /تفاوض/ },
    'الإغلاق': { re: /إغلاق|الاغلاق|اغلاق/ },
    'المتابعة': { re: /المتابعة مع العملاء|متابعة العملاء|المتابعة الاحترافية|علاقات العملاء|ولاء العملاء|استبقاء|ما بعد البيع|المتابعة/ },
    'خدمة العملاء': { re: /خدمة العملاء|تجربة العميل|شكاوى العملاء|رضا العملاء|مقدم الخدمة/ },
    'الموارد البشرية': { re: /الموارد البشرية|التوظيف|الأداء الوظيفي|تخطيط الأداء|التحفيز/ },
  },
  sector: {
    'عقار': { re: /عقار/, not: /المالية والمحاسبة/ },
    'تأمين': { re: /تأمين|تامين/, cat: /قطاع التأمين/, not: /غسيل|الإرهاب|الارهاب|الاحتيال/ },
    'تمويل وبنوك': { re: /مصرف|بنك|بنوك|التمويل/, cat: /القطاع المصرفي/, not: /غسيل|الإرهاب|الارهاب|الاحتيال/ },
    'تجزئة': { re: /قطاع التجزئة|عملاء التجزئة|محلات|الملابس|المطاعم|التجزئة/, not: /مصرف|شبكات/ },
    'صحي': { re: /الشركات الطبية|الصحي|الطبي|الرعاية الصحية|مستشف|صيدل/, not: /السلامة المهنية|اللغة الطبيعية|الاحتيال/ },
    /** No sector picked: general sales and service courses. */
    'أخرى': { cat: /المبيعات وخدمة العملاء/, not: /المحاسب|الديون/ },
  },
  level: {
    'موظف مبيعات': { re: /مهارات البيع|المهارات البيعية|البائع|مندوب|رجل المبيعات|للموظفين/ },
    'موظف خدمة عملاء': { re: /مقدم خدمة العملاء|موظف خدمة|مدخل إلى خدمة العملاء|التميز في خدمة العملاء|خدمة العملاء/ },
    'مشرف': { re: /للمشرفين|الإشرافية|المدراء الجدد|إدارة أداء الفريق|إدارة النزاعات بين فرق العمل|الكوتشنج لفرق المبيعات|التفويض/, not: /Machine Learning/ },
    'مدير مبيعات': { re: /إدارة المبيعات|مدير المبيعات|فريق المبيعات|خطط المبيعات|إدارة أداء الفريق|الكوتشنج/ },
    'مدير خدمة عملاء': { re: /إدارة خدمة العملاء|جودة الخدمة|تحسين التجربة|إدارة شكاوى|إدارة تجربة العميل|تجربة العميل|تحسين جودة/ },
  },
  env: {
    'البيع الميداني': { re: /الزيارة|ميداني|بيع التوزيع|البيع الخارجي|المندوب|الفرع/ },
    'داخل المعارض': { re: /صالة العرض|المعارض|المعرض|محلات/, not: /3d max/i },
    'عبر الهاتف': { re: /الهاتف|هاتفي|TELEPHONING|المكالم/i },
    'البيع الإلكتروني': { re: /البيع الإلكتروني|البيع أونلاين|التجارة الإلكترونية|المتجر الإلكتروني|المتاجر الإلكترونية|التسويق الإلكتروني|صفحات الهبوط|السوشيال/ },
    'مراكز خدمة العملاء': { re: /مراكز الاتصال|مركز الاتصال|شكاوى|خدمة العملاء/ },
  },
}

/** Sales and service vocabulary: a small nudge so the sector pools lead with selling, not compliance. */
const SALES = /بيع|البيع|مبيعات|المبيعات|العميل|العملاء|عملاء|تسويق|خدمة/
/** Parts of a report series («الجزء الأول: …») read badly out of order: skip them. */
const SKIP = /^الجزء\s/

const clean = (value) => (value ?? '').replace(/⁠/g, '').trim()

async function getJson(path) {
  const response = await fetch(`${API}${path}`, { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${path}`)
  return response.json()
}

async function catalogue() {
  const items = []
  for (let offset = 0; ; offset += PAGE) {
    const page = await getJson(`/api/v1/b2b/courses?${new URLSearchParams({ limit: String(PAGE), offset: String(offset) })}`)
    items.push(...page.items)
    if (page.items.length < PAGE || items.length >= page.total) return items
  }
}

function score(program, rule) {
  const title = clean(program.title)
  const description = clean(program.short_description)
  const category = program.category?.name ?? ''
  if (SKIP.test(title)) return 0
  if (rule.not && (rule.not.test(title) || rule.not.test(category))) return 0
  let points = 0
  if (rule.re?.test(title)) points += 10
  else if (rule.re?.test(description)) points += 4
  if (rule.cat?.test(category)) points += rule.re ? 5 : 10
  if (!points) return 0
  if (SALES.test(title)) points += 3
  if (/المبيعات وخدمة العملاء/.test(category) || !category) points += 2
  if (program.trainers?.length) points += 1
  return points
}

/** Only the fields the path builder renders. */
function slim(program) {
  return {
    program_id: program.program_id,
    title: clean(program.title),
    slug: program.slug,
    image_url: program.image_url,
    lesson_count: program.lesson_count,
    duration_seconds: program.duration_seconds,
    trainers: program.trainers.slice(0, 1).map(({ name, avatar_url }) => ({ name, avatar_url })),
  }
}

const programs = await catalogue()
console.log(`Read ${programs.length} B2B programs from ${API}`)

/** Every option's full ranking, best first (programs, not pages: one course page can hold several programs). */
const full = {}
for (const dim of paths.dimensions) {
  const rules = RULES[dim.key]
  if (!rules) throw new Error(`no keyword rules for dimension «${dim.key}»`)
  full[dim.key] = {}
  for (const option of dim.options) {
    const rule = rules[option]
    if (!rule) throw new Error(`no keyword rule for ${dim.key} «${option}»: add one to RULES`)
    const scored = programs
      .map((program, order) => ({ program, order, points: score(program, rule) }))
      .filter((item) => item.points > 0)
      .sort((a, b) => b.points - a.points || a.order - b.order)
    // Weak matches (description or category only) stay out once the title matches are enough to choose from:
    // the builder prefers a course that fits two picks, and a weak one must not win that way.
    const titled = scored.filter((item) => item.points >= 10)
    const ranked = titled.length >= 3 ? titled : scored
    if (ranked.length === 0) throw new Error(`no B2B programs for ${dim.key} «${option}»`)
    full[dim.key][option] = ranked
  }
}

/** Programs whose title matches an option outright, with the dimensions they match. */
const strong = new Map()
for (const [dim, options] of Object.entries(full)) {
  for (const ranked of Object.values(options)) {
    for (const { program, points } of ranked) {
      if (points < 10) continue
      if (!strong.has(program.program_id)) strong.set(program.program_id, new Set())
      strong.get(program.program_id).add(dim)
    }
  }
}

/**
 * Each pool: the option's top POOL, plus every program whose title also answers
 * another dimension (closing + real estate, objections + phone…), so the builder
 * can find the course that fits two picks at once. Capped at CAP.
 */
const kept = new Map()
const pools = {}
for (const [dim, options] of Object.entries(full)) {
  pools[dim] = {}
  for (const [option, ranked] of Object.entries(options)) {
    // The best POOL distinct course pages (a page can hold several programs; one stands for it)…
    const pages = new Set()
    const best = ranked.filter(({ program }) => {
      const page = program.slug ?? program.program_id
      if (pages.has(page) || pages.size >= POOL) return false
      pages.add(page)
      return true
    })
    // …plus the programs whose title also answers another dimension, whatever their page.
    const crossing = ranked.filter(({ program, points }) => points >= 10 && (strong.get(program.program_id)?.size ?? 0) > 1)
    const pool = [...new Set([...best, ...crossing])].slice(0, CAP)
    for (const { program } of pool) kept.set(program.program_id, slim(program))
    pools[dim][option] = pool.map(({ program }) => program.program_id)
    console.log(`  ${dim} · ${option} (${pool.length}): ${pool.slice(0, 3).map(({ program }) => clean(program.title)).join(' | ')}`)
  }
}

const usedTracks = new Set(paths.dimensions.flatMap((dim) => ('tracks' in dim ? dim.tracks : [])))
const tracks = (await getJson('/api/v1/b2b/tracks')).items
const data = {
  syncedAt: new Date().toISOString(),
  source: API,
  tracks: tracks
    .filter((track) => usedTracks.has(track.key))
    .map(({ key, name, categories, program_count }) => ({ key, name, categories, program_count })),
  programs: Object.fromEntries(kept),
  pools,
}
writeFileSync(OUT, `${JSON.stringify(data, null, 2)}\n`)
console.log(`Wrote ${kept.size} programs in ${Object.values(pools).reduce((n, p) => n + Object.keys(p).length, 0)} option pools to src/content/pathCourses.json`)
