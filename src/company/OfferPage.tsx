import { useEffect, useMemo, useState } from 'react'
import NumberFlow from '@number-flow/react'
import { motion, useReducedMotion } from 'motion/react'
import { BadgeCheck, Building2, CalendarClock, Gift, GraduationCap, Minus, Plus, PlayCircle, Sparkles, Timer, Users, Wallet, Layers } from 'lucide-react'
import { Cell, Line, LineChart, Pie, PieChart, ReferenceDot, XAxis, YAxis, CartesianGrid } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '../ui/chart'
import type { ChartConfig } from '../ui/chart'
import { CountUp } from '../motion/CountUp'
import { Reveal } from '../motion/Reveal'
import { loadOverview } from './api'
import type { CompanyPage, Overview } from './api'
import { money, quote } from './pricing'
import { RepCard, TypeIn } from './parts'
import { useCountdown } from './useCountdown'
import { arDate, whatsappLink } from './format'

const YEARS_LABEL: Record<number, string> = { 1: 'سنة', 2: 'سنتان', 3: '3 سنوات' }
const yearsLabel = (y: number) => YEARS_LABEL[y] ?? `${y} سنوات`
const usersLabel = (n: number) => (n === 1 ? 'مستخدم واحد' : n === 2 ? 'مستخدمان' : n <= 10 ? `${n} مستخدمين` : `${n} مستخدمًا`)

/** User counts sampled for the per-user cost curve (log-spaced, plus every tier edge). */
function samplePoints(min: number, max: number, edges: number[]): number[] {
  const out = new Set<number>([min, max, ...edges.filter((e) => e >= min && e <= max)])
  for (let v = min; v <= max; v = Math.ceil(v * 1.25)) out.add(v)
  edges.forEach((e) => e - 1 >= min && out.add(e - 1))
  return [...out].sort((a, b) => a - b)
}

const Sar = ({ size = 'md' }: { size?: 'sm' | 'md' }) => <span className={`cp-sar cp-sar--${size}`}>ريال</span>

export default function OfferPage({ page }: { page: CompanyPage }) {
  const { rules } = page
  const reduce = useReducedMotion()
  const clampUsers = (n: number) => Math.min(rules.max_users, Math.max(rules.min_users, Math.round(n) || rules.min_users))
  const [users, setUsers] = useState(() => clampUsers(page.offer.users))
  const [years, setYears] = useState(() => (rules.years.some((y) => y.years === page.offer.years) ? page.offer.years : 1))
  const rep = page.offer.rep_discount_pct
  const q = useMemo(() => quote(users, years, rep, rules), [users, years, rep, rules])
  const proposed = useMemo(() => quote(clampUsers(page.offer.users), page.offer.years, rep, rules), [page, rules, rep]) // eslint-disable-line react-hooks/exhaustive-deps
  const countdown = useCountdown(page.valid_until)
  const expired = countdown?.expired ?? false
  const tiers = [...rules.tiers].sort((a, b) => a.min - b.min)
  const capped = q.tier_pct + q.years_pct + q.rep_pct > q.pct
  const changed = users !== proposed.users || years !== proposed.years

  // ---------------------------------------------------------------- charts data
  const breakdown = [
    { key: 'net', name: 'قيمة الاشتراك', value: q.net, fill: 'var(--ink)' },
    { key: 'vat', name: 'ضريبة القيمة المضافة', value: q.vat, fill: 'var(--yellow)' },
    { key: 'discount', name: 'توفيركم', value: q.discount, fill: 'var(--coral)' },
  ]
  const curve = useMemo(() => {
    const xs = samplePoints(rules.min_users, Math.min(rules.max_users, 300), tiers.map((t) => t.min))
    if (!xs.includes(users) && users <= 300) xs.push(users)
    return xs
      .sort((a, b) => a - b)
      .map((n) => {
        const row: Record<string, number> = { users: n }
        for (const y of rules.years) row[`y${y.years}`] = quote(n, y.years, rep, rules).per_user_month
        return row
      })
  }, [rules, rep, users]) // eslint-disable-line react-hooks/exhaustive-deps
  const curveConfig: ChartConfig = Object.fromEntries(
    rules.years.map((y, i) => [`y${y.years}`, { label: `اشتراك ${yearsLabel(y.years)}`, color: ['var(--ink)', 'var(--purple)', 'var(--coral)'][i % 3] }]),
  )
  const [overview, setOverview] = useState<Overview | null>(null)
  useEffect(() => {
    let alive = true
    void loadOverview(page.hash.startsWith('DEMO')).then((o) => alive && setOverview(o))
    return () => {
      alive = false
    }
  }, [page.hash])
  const STAT_ICONS: Record<string, typeof GraduationCap> = { programs: GraduationCap, categories: Layers, lessons: PlayCircle, companies: Building2 }
  const stats = (overview?.stats ?? []).filter((s) => s.key in STAT_ICONS).slice(0, 4)
  const categories = [...(overview?.categories ?? [])]
    .sort((a, b) => b.program_count - a.program_count)
    .slice(0, 8)
    .map((c) => ({ name: c.name, courses: c.program_count }))

  const waText = `مرحبًا ${page.rep?.name ?? ''}، اطلعت على عرض السعر رقم ${page.quote_number ?? ''} لـ ${page.company}. نفكر في ${usersLabel(users)} لمدة ${yearsLabel(years)} بإجمالي ${money(q.total_display)} ريال. نود مراجعة العرض معكم.`
  const waHref = whatsappLink(page.rep?.whatsapp ?? page.rep?.phone, waText)

  const step = (delta: number) => setUsers((n) => clampUsers(n + delta))

  return (
    <>
      {/* ------------------------------------------------------------------ hero */}
      <section className="cp-hero">
        <div className="cp-hero__glow" aria-hidden="true" />
        <div className="cp-wrap cp-hero__grid">
          <div className="cp-hero__copy">
            <motion.p
              className="cp-eyebrow"
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Sparkles size={15} aria-hidden="true" /> عرض أُعدّ خصيصًا لكم
            </motion.p>
            <h1 className="cp-hero__title">
              <span className="cp-hero__hello">{page.contact_name ? `أهلًا ${page.contact_name}،` : 'أهلًا بكم،'}</span>
              <TypeIn text={page.company} className="cp-hero__company" />
            </h1>
            <motion.p
              className="cp-hero__lead"
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5 }}
            >
              يسعدنا اختياركم لماستري أكاديمي لتكون الشريك التدريبي الأول لفريقكم. جهّزنا لكم هذا العرض بناءً على احتياج {page.company}، وتقدرون تعدّلون عدد المستخدمين ومدة الاشتراك وتشوفون السعر يتحدث مباشرة.
            </motion.p>
            <motion.dl
              className="cp-hero__meta"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              {page.quote_number ? (
                <div>
                  <dt>رقم العرض</dt>
                  <dd>{page.quote_number}</dd>
                </div>
              ) : null}
              {page.issued_at ? (
                <div>
                  <dt>التاريخ</dt>
                  <dd>{arDate(page.issued_at)}</dd>
                </div>
              ) : null}
              {page.valid_until ? (
                <div>
                  <dt>صالح حتى</dt>
                  <dd>{arDate(page.valid_until)}</dd>
                </div>
              ) : null}
            </motion.dl>
          </div>

          <motion.aside
            className="cp-hero__card"
            initial={reduce ? false : { opacity: 0, y: 26, rotate: -1.5 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="cp-hero__card-head">
              <span>منصة تدريب الشركات</span>
              <span className="cp-chip cp-chip--coral">خصم {proposed.pct}%</span>
            </div>
            <div className="cp-hero__card-total">
              <NumberFlow value={proposed.total_display} locales="en-US" />
              <Sar />
            </div>
            <div className="cp-hero__card-sub">
              {usersLabel(proposed.users)} · اشتراك {yearsLabel(proposed.years)} · شامل الضريبة
            </div>
            <div className="cp-hero__card-save">
              <Gift size={16} aria-hidden="true" /> وفّرتم {money(proposed.discount)} ريال
            </div>
            <a className="cp-btn cp-btn--ink cp-btn--block" href="#calculator">
              خصّصوا العرض
            </a>
          </motion.aside>
        </div>
        {page.rep ? (
          <div className="cp-wrap">
            <RepCard rep={page.rep} message={`مرحبًا ${page.rep.name}، عندي سؤال عن عرض ${page.company}.`} />
          </div>
        ) : null}
      </section>

      {/* ------------------------------------------------------------------ calculator */}
      <section className="cp-section cp-section--cream" id="calculator">
        <div className="cp-wrap">
          <Reveal>
            <p className="cp-kicker">احسبوها بأنفسكم</p>
            <h2 className="cp-h2">عرضكم، بالأرقام اللي تناسبكم</h2>
            <p className="cp-lead">
              غيّروا عدد المستخدمين أو مدة الاشتراك، وكل الأرقام تتحدث فورًا. كل ما زاد الفريق أو طالت المدة، زاد الخصم.
            </p>
          </Reveal>

          <div className="cp-calc">
            <div className="cp-calc__controls">
              <div className="cp-field">
                <label className="cp-field__label" htmlFor="cp-users">
                  <Users size={17} aria-hidden="true" /> عدد المستخدمين
                </label>
                <div className="cp-stepper">
                  <button type="button" className="cp-stepper__btn" onClick={() => step(1)} aria-label="زيادة مستخدم">
                    <Plus size={18} />
                  </button>
                  <input
                    id="cp-users"
                    className="cp-stepper__value"
                    inputMode="numeric"
                    value={users}
                    onChange={(e) => {
                      const n = Number(e.target.value.replace(/\D/g, ''))
                      if (Number.isFinite(n) && n > 0) setUsers(Math.min(rules.max_users, n))
                    }}
                    onBlur={() => setUsers((n) => clampUsers(n))}
                    aria-describedby="cp-users-hint"
                  />
                  <button type="button" className="cp-stepper__btn" onClick={() => step(-1)} aria-label="إنقاص مستخدم">
                    <Minus size={18} />
                  </button>
                </div>
                <input
                  type="range"
                  className="cp-range"
                  min={rules.min_users}
                  max={Math.min(rules.max_users, 300)}
                  value={Math.min(users, 300)}
                  onChange={(e) => setUsers(clampUsers(Number(e.target.value)))}
                  aria-label="عدد المستخدمين"
                  style={{ ['--fill' as string]: `${((Math.min(users, 300) - rules.min_users) / (Math.min(rules.max_users, 300) - rules.min_users)) * 100}%` }}
                />
                <p className="cp-field__hint" id="cp-users-hint">
                  من {rules.min_users} إلى {rules.max_users} مستخدم
                </p>
              </div>

              <div className="cp-tiers" role="list" aria-label="شرائح الخصم">
                {tiers.map((tier, i) => {
                  const next = tiers[i + 1]
                  const active = users >= tier.min && (!next || users < next.min)
                  const reached = users >= tier.min
                  return (
                    <button
                      type="button"
                      role="listitem"
                      key={tier.min}
                      className={`cp-tier${active ? ' is-active' : ''}${reached ? ' is-reached' : ''}`}
                      onClick={() => setUsers(clampUsers(tier.min))}
                    >
                      <span className="cp-tier__pct">{tier.pct}%</span>
                      <span className="cp-tier__range">{next ? `${tier.min}–${next.min - 1}` : `${tier.min}+`} مستخدم</span>
                    </button>
                  )
                })}
              </div>

              <div className="cp-field">
                <span className="cp-field__label">
                  <CalendarClock size={17} aria-hidden="true" /> مدة الاشتراك
                </span>
                <div className="cp-years" role="radiogroup" aria-label="مدة الاشتراك">
                  {rules.years.map((y) => (
                    <button
                      key={y.years}
                      type="button"
                      role="radio"
                      aria-checked={years === y.years}
                      className={`cp-years__opt${years === y.years ? ' is-on' : ''}`}
                      onClick={() => setYears(y.years)}
                    >
                      {years === y.years ? <motion.span layoutId="cp-years-pill" className="cp-years__pill" /> : null}
                      <span className="cp-years__name">{yearsLabel(y.years)}</span>
                      <span className="cp-years__off">{y.pct ? `+${y.pct}% خصم` : 'الأساس'}</span>
                    </button>
                  ))}
                </div>
              </div>

              {rep > 0 ? (
                <div className="cp-special">
                  <Gift size={20} aria-hidden="true" />
                  <div>
                    <strong>خصم خاص لكم: {q.rep_pct}%</strong>
                    <span>أضافه {page.rep?.name ?? 'خبير المبيعات'} تقديرًا لـ {page.company}، فوق خصم الشريحة.</span>
                  </div>
                </div>
              ) : null}
              {changed ? (
                <button
                  type="button"
                  className="cp-link"
                  onClick={() => {
                    setUsers(proposed.users)
                    setYears(proposed.years)
                  }}
                >
                  الرجوع للعرض المقترح ({usersLabel(proposed.users)}، {yearsLabel(proposed.years)})
                </button>
              ) : null}
            </div>

            <div className="cp-receipt" aria-live="polite">
              <div className="cp-receipt__head">
                <span>منصة تدريب الشركات · اشتراك {yearsLabel(years)}</span>
                <span className="cp-receipt__no">#{page.quote_number}</span>
              </div>
              <div className="cp-receipt__row">
                <span>
                  {money(rules.unit_price)} ريال × {usersLabel(users)}
                  {years > 1 ? ` × ${yearsLabel(years)}` : ''}
                </span>
                <span>
                  <NumberFlow value={q.gross} locales="en-US" /> <Sar size="sm" />
                </span>
              </div>
              <div className="cp-receipt__row cp-receipt__row--off">
                <span>
                  الخصم {q.pct}%
                  <small>
                    شريحة {q.tier_pct}%{q.years_pct ? ` + مدة ${q.years_pct}%` : ''}
                    {q.rep_pct ? ` + خاص ${q.rep_pct}%` : ''}
                    {capped ? ` (الحد الأعلى ${rules.max_discount_pct}%)` : ''}
                  </small>
                </span>
                <span>
                  − <NumberFlow value={q.discount} locales="en-US" format={{ maximumFractionDigits: 2 }} /> <Sar size="sm" />
                </span>
              </div>
              <div className="cp-receipt__row">
                <span>ضريبة القيمة المضافة {rules.vat_pct}%</span>
                <span>
                  <NumberFlow value={q.vat} locales="en-US" format={{ maximumFractionDigits: 2 }} /> <Sar size="sm" />
                </span>
              </div>
              <div className="cp-receipt__total">
                <span>الإجمالي</span>
                <span className="cp-receipt__total-num">
                  <NumberFlow value={q.total_display} locales="en-US" />
                  <Sar />
                </span>
              </div>
              <div className="cp-receipt__per">
                <span>
                  <Wallet size={16} aria-hidden="true" /> تكلفة المستخدم شهريًا
                </span>
                <strong>
                  <NumberFlow value={q.per_user_month} locales="en-US" format={{ maximumFractionDigits: 2 }} /> ريال
                  <small> قبل الضريبة</small>
                </strong>
              </div>
              <div className="cp-receipt__save">
                <Gift size={16} aria-hidden="true" /> وفّرتم <NumberFlow value={q.discount} locales="en-US" format={{ maximumFractionDigits: 0 }} /> ريال مع
                هذا الاختيار
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ charts */}
      <section className="cp-section">
        <div className="cp-wrap">
          <Reveal>
            <p className="cp-kicker">الصورة كاملة</p>
            <h2 className="cp-h2">وين يروح كل ريال؟</h2>
          </Reveal>
          <div className="cp-charts">
            <Reveal className="cp-card">
              <h3 className="cp-card__title">تفصيل الاستثمار</h3>
              <p className="cp-card__sub">قيمة الاشتراك والضريبة وما توفّرونه، حسب اختياركم الحالي.</p>
              <div className="cp-donut">
                <ChartContainer config={{}} height={240}>
                  <PieChart>
                    <Pie
                      data={breakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="62%"
                      outerRadius="92%"
                      paddingAngle={2}
                      stroke="none"
                      isAnimationActive={!reduce}
                      animationDuration={900}
                    >
                      {breakdown.map((d) => (
                        <Cell key={d.key} fill={d.fill} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent hideLabel valueSuffix=" ريال" />} />
                  </PieChart>
                </ChartContainer>
                <div className="cp-donut__center" aria-hidden="true">
                  <span>الإجمالي</span>
                  <strong>{money(q.total_display)}</strong>
                  <span>ريال</span>
                </div>
              </div>
              <ul className="cp-legend">
                {breakdown.map((d) => (
                  <li key={d.key}>
                    <span className="cp-legend__dot" style={{ background: d.fill }} />
                    <span>{d.name}</span>
                    <strong>{money(d.value)}</strong>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal className="cp-card" delay={0.1}>
              <h3 className="cp-card__title">تكلفة المستخدم شهريًا</h3>
              <p className="cp-card__sub">كل ما كبر الفريق وطالت المدة، قلّت التكلفة. النقطة تمثل اختياركم.</p>
              <ChartContainer config={curveConfig} height={260}>
                <LineChart data={curve} margin={{ top: 12, right: 8, left: 8, bottom: 4 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 4" />
                  <XAxis
                    dataKey="users"
                    type="number"
                    scale="log"
                    domain={[rules.min_users, Math.min(rules.max_users, 300)]}
                    ticks={[5, 15, 50, 100, 300].filter((t) => t >= rules.min_users)}
                    reversed
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                  />
                  <YAxis orientation="right" tickLine={false} axisLine={false} width={40} tickMargin={6} domain={['dataMin - 5', 'dataMax + 5']} />
                  <ChartTooltip
                    content={<ChartTooltipContent config={curveConfig} valueSuffix=" ريال" labelFormatter={(l) => `${l} مستخدم`} />}
                  />
                  {rules.years.map((y) => (
                    <Line
                      key={y.years}
                      type="stepAfter"
                      dataKey={`y${y.years}`}
                      stroke={`var(--color-y${y.years})`}
                      strokeWidth={y.years === years ? 3 : 1.5}
                      strokeOpacity={y.years === years ? 1 : 0.45}
                      dot={false}
                      isAnimationActive={!reduce}
                      animationDuration={1100}
                    />
                  ))}
                  {users <= 300 ? (
                    <ReferenceDot x={users} y={q.per_user_month} r={7} fill="var(--coral)" stroke="var(--surface)" strokeWidth={3} />
                  ) : null}
                </LineChart>
              </ChartContainer>
              <ul className="cp-legend cp-legend--row">
                {rules.years.map((y) => (
                  <li key={y.years} className={y.years === years ? 'is-on' : ''}>
                    <span className="cp-legend__dot" style={{ background: curveConfig[`y${y.years}`].color }} />
                    <span>{yearsLabel(y.years)}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ included */}
      {stats.length || categories.length ? (
        <section className="cp-section cp-section--ink">
          <div className="cp-wrap">
            <Reveal>
              <p className="cp-kicker cp-kicker--coral">وش يحصل عليه فريقكم</p>
              <h2 className="cp-h2">مكتبة كاملة، من أول يوم</h2>
            </Reveal>
            <div className="cp-stats">
              {stats.map((s) => ({ icon: STAT_ICONS[s.key], value: s.value, label: s.label, suffix: s.suffix ?? '' })).map((s, i) => (
                <Reveal key={s.label} delay={i * 0.08} className="cp-stat">
                  <s.icon size={22} aria-hidden="true" />
                  <CountUp value={s.value} suffix={s.suffix} className="cp-stat__num" />
                  <span className="cp-stat__label">{s.label}</span>
                </Reveal>
              ))}
            </div>
            {categories.length ? (
              <Reveal className="cp-card cp-card--ink">
                <h3 className="cp-card__title">البرامج حسب المجال</h3>
                <ol className="cp-hbars">
                  {categories.map((c, i) => (
                    <li key={c.name} className="cp-hbars__row">
                      <span className="cp-hbars__name">{c.name}</span>
                      <span className="cp-hbars__track">
                        <motion.span
                          className="cp-hbars__bar"
                          initial={reduce ? false : { scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true, amount: 0.8 }}
                          transition={{ duration: 0.9, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] }}
                          style={{ width: `${(c.courses / categories[0].courses) * 100}%` }}
                        />
                      </span>
                      <span className="cp-hbars__val">{c.courses}</span>
                    </li>
                  ))}
                </ol>
              </Reveal>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------------------------ terms */}
      <section className="cp-section">
        <div className="cp-wrap cp-terms">
          <Reveal className="cp-card">
            <h2 className="cp-h3">الشروط والأحكام</h2>
            <ul className="cp-checks">
              <li>
                <BadgeCheck size={20} aria-hidden="true" /> يتم دفع 100% من قيمة الفاتورة قبل تسليم المنصة.
              </li>
              <li>
                <BadgeCheck size={20} aria-hidden="true" /> يتم تسليم المنصة خلال 10 أيام عمل من تاريخ استلام إيصال الدفع وبيانات المستخدمين.
              </li>
              <li>
                <BadgeCheck size={20} aria-hidden="true" /> الأسعار بالريال السعودي، وتشمل ضريبة القيمة المضافة {rules.vat_pct}% في الإجمالي.
              </li>
            </ul>
          </Reveal>
          {countdown ? (
            <Reveal className={`cp-card cp-countdown${expired ? ' is-expired' : ''}`} delay={0.1}>
              <h2 className="cp-h3">
                <Timer size={20} aria-hidden="true" /> {expired ? 'انتهت مدة سريان العرض' : 'مدة سريان العرض'}
              </h2>
              {expired ? (
                <p className="cp-card__sub">تواصلوا مع {page.rep?.name ?? 'خبير المبيعات'} ويحدّث لكم العرض بكل سرور.</p>
              ) : (
                <>
                  <div className="cp-countdown__grid" aria-label={`متبقٍ ${countdown.days} يوم و${countdown.hours} ساعة`}>
                    {[
                      [countdown.days, 'يوم'],
                      [countdown.hours, 'ساعة'],
                      [countdown.minutes, 'دقيقة'],
                      [countdown.seconds, 'ثانية'],
                    ].map(([v, l]) => (
                      <div key={l as string} className="cp-countdown__cell">
                        <NumberFlow value={v as number} locales="en-US" format={{ minimumIntegerDigits: 2 }} />
                        <span>{l}</span>
                      </div>
                    ))}
                  </div>
                  <p className="cp-card__sub">العرض صالح حتى {arDate(page.valid_until)}.</p>
                </>
              )}
            </Reveal>
          ) : null}
        </div>
      </section>

      {/* ------------------------------------------------------------------ CTA */}
      <section className="cp-cta">
        <div className="cp-wrap cp-cta__inner">
          <div>
            <h2 className="cp-cta__title">نراجع العرض معكم؟</h2>
            <p className="cp-cta__lead">
              {page.rep?.name ?? 'خبير المبيعات'} جاهز يجاوب على أي سؤال ويعدّل العرض حسب احتياج {page.company}. نرسل له اختياركم الحالي
              ({usersLabel(users)}، {yearsLabel(years)}، {money(q.total_display)} ريال) بضغطة.
            </p>
          </div>
          {waHref ? (
            <a className="cp-btn cp-btn--ink cp-btn--lg" href={waHref} target="_blank" rel="noopener noreferrer">
              راسلوا {page.rep?.name ?? 'خبير المبيعات'} على واتساب
            </a>
          ) : null}
        </div>
      </section>
    </>
  )
}
