import { useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import {
  Award,
  BarChart3,
  ClipboardList,
  Download,
  FileSignature,
  FileSpreadsheet,
  FileText,
  Headset,
  LayoutList,
  Mail,
  MessageCircle,
  PartyPopper,
  Rocket,
  Target,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Reveal } from '../motion/Reveal'
import type { CompanyPage, Phase } from './api'
import { RepCard, TypeIn } from './parts'
import { arDate, arShortDate, whatsappLink } from './format'

const DAY = 86_400_000
const day = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`).getTime()
const yearsText = (y: number) => (y === 1 ? 'سنة' : y === 2 ? 'سنتان' : `${y} سنوات`)

type Item = { icon: LucideIcon; title: string; text?: string; en?: string }
type Stage = { key: string; no: string; title: string; en: string; badge?: string; lead: string; items: Item[]; note?: Item }

const STAGES: Stage[] = [
  {
    key: 'contracting',
    no: '01',
    title: 'التعاقد والاعتماد',
    en: 'Contracting & Service Agreement',
    lead: 'نعتمد معكم الاتفاقية ونطاق الخدمة، ونرتّب كل ما تم الاتفاق عليه قبل بدء المشروع بالترتيب الذي سيصلكم.',
    items: [{ icon: FileSignature, title: 'اعتماد الاتفاقية ونطاق الخدمة' }],
  },
  {
    key: 'tna',
    no: '02',
    title: 'تحليل الاحتياج التدريبي',
    en: 'Training Needs Analysis - TNA',
    badge: 'المرحلة الأولى',
    lead: 'بعد اعتماد الاتفاقية مباشرة، نبدأ جمع البيانات وتحليلها لبناء الخطة التدريبية لفريقكم.',
    items: [
      { icon: Users, title: 'جمع بيانات الموظفين الهيكلية', text: 'كشف بيانات الموظفين.' },
      { icon: FileText, title: 'بطاقات الوصف الوظيفي', en: 'Job description', text: 'لكل مسمى وظيفي.' },
      { icon: ClipboardList, title: 'ملف الجدارات والكفاءات', en: 'Competences', text: 'المطلوبة لكل وظيفة.' },
      {
        icon: BarChart3,
        title: 'تقييم الأداء الحالي',
        en: 'KPIs appraisal',
        text: 'مراجعة تقييمات مؤشرات الأداء لآخر 3 أشهر لجميع الموظفين.',
      },
    ],
    note: {
      icon: Target,
      title: 'اجتماع التوجيه الاستراتيجي',
      text: 'نعقد معكم اجتماعًا لوضع سياسة التدريب والأهداف وفق الجدارات المطلوبة لتحقيق الهدف الرئيسي للشركة.',
    },
  },
  {
    key: 'design',
    no: '03',
    title: 'تصميم الخطة التدريبية',
    en: 'Training Plan Design',
    badge: 'المرحلة الثانية · 3 أيام',
    lead: 'نحوّل نتائج التحليل إلى خطة واضحة، ونعتمدها معكم قبل أي إطلاق.',
    items: [
      { icon: LayoutList, title: 'تنسيق وتجهيز الخطة', text: 'بناءً على نتائج مرحلة تحليل الاحتياج (TNA).' },
      { icon: ClipboardList, title: 'إقرار جدول المواعيد والمسارات', text: 'اعتماد المسارات قبل إطلاقها للموظفين.' },
    ],
  },
  {
    key: 'launch',
    no: '04',
    title: 'التفعيل المباشر والإشراف',
    en: 'Platform Launch & Management',
    badge: 'المرحلة الثالثة',
    lead: 'نطلق المنصة لفريقكم ونكون معكم في كل خطوة.',
    items: [
      { icon: Rocket, title: 'إطلاق المنصة للموظفين', text: 'إسناد المرحلة الأولى من الخطة التدريبية للمتدربين.' },
      { icon: Mail, title: 'إرسال بريد لجميع الموظفين', text: 'بتفاصيل الدخول والمسار المسند لكل موظف.' },
      { icon: Headset, title: 'الدعم الفني المباشر', text: 'دعم فني متاح 24/7 لأي استفسار أو مشكلة تقنية للموظفين والإدارة.' },
    ],
  },
  {
    key: 'review',
    no: '05',
    title: 'التقييم والمتابعة المستمرة',
    en: 'Review & Recognition',
    badge: 'المرحلة الرابعة',
    lead: 'نقيس أثر التدريب ونحفّز الفريق طوال مدة الاشتراك.',
    items: [
      { icon: Target, title: 'قياس أثر التدريب وتحفيز الفريق' },
      { icon: BarChart3, title: 'المتابعة الشهرية', text: 'اجتماعات شهرية لمراجعة مؤشرات الأداء والتقارير والتأكد من تحقيق الهدف.' },
      {
        icon: Award,
        title: 'حفلات التكريم والشهادات',
        text: 'شهادات مهنية معتمدة وحفلات تكريم سنوية للمتميزين لضمان استمرارية التفاعل.',
      },
    ],
  },
]

/** Which phase today falls in (or the next one when between phases). */
function currentPhase(phases: Phase[], now: number): string | null {
  for (const p of phases) if (now >= day(p.start) - DAY / 2 && now <= day(p.end) + DAY / 2) return p.key
  return phases.find((p) => day(p.start) > now)?.key ?? null
}

function Gantt({ phases }: { phases: Phase[] }) {
  const reduce = useReducedMotion()
  const [now] = useState(() => Date.now())
  if (!phases.length) return null
  // The review phase runs all year: cap the axis so the first weeks stay readable.
  const start = Math.min(...phases.map((p) => day(p.start)))
  const firstReview = phases.find((p) => p.key === 'review')
  const end = Math.max(
    ...phases.filter((p) => p.key !== 'review').map((p) => day(p.end)),
    firstReview ? day(firstReview.start) + 14 * DAY : 0,
  )
  const span = Math.max(end - start, DAY)
  const pct = (t: number) => Math.min(100, Math.max(0, ((t - start) / span) * 100))
  const todayIn = now >= start && now <= end
  const ticks = Array.from({ length: 5 }, (_, i) => start + (span * i) / 4)

  return (
    <div className="cp-gantt" role="img" aria-label="الجدول الزمني لمراحل التهيئة">
      <div className="cp-gantt__axis" aria-hidden="true">
        {ticks.map((t) => (
          <span key={t} style={{ insetInlineStart: `${pct(t)}%` }}>
            {arShortDate(new Date(t).toISOString())}
          </span>
        ))}
      </div>
      {phases.map((p, i) => {
        const left = pct(day(p.start))
        const right = p.key === 'review' ? 100 : pct(day(p.end) + DAY)
        const width = Math.max(right - left, 2.5)
        const active = now >= day(p.start) - DAY / 2 && now <= day(p.end) + DAY / 2
        const done = now > day(p.end) + DAY / 2
        return (
          <div className="cp-gantt__row" key={p.key}>
            <div className="cp-gantt__label">
              <strong>{p.title}</strong>
              <span>
                {arShortDate(p.start)}
                {p.end !== p.start ? ` ← ${p.key === 'review' ? 'شهريًا' : arShortDate(p.end)}` : ''}
              </span>
            </div>
            <div className="cp-gantt__track">
              <motion.div
                className={`cp-gantt__bar${active ? ' is-active' : ''}${done ? ' is-done' : ''}${p.key === 'review' ? ' is-open' : ''}`}
                style={{ insetInlineStart: `${left}%`, width: `${width}%`, transformOrigin: 'right' }}
                initial={reduce ? false : { scaleX: 0, opacity: 0 }}
                whileInView={{ scaleX: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.8, delay: 0.15 + i * 0.14, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        )
      })}
      {todayIn ? (
        <div className="cp-gantt__today" style={{ insetInlineStart: `calc(var(--gantt-label) + (100% - var(--gantt-label)) * ${pct(now) / 100})` }}>
          <span>اليوم</span>
        </div>
      ) : null}
    </div>
  )
}

export default function OnboardingPage({ page }: { page: CompanyPage }) {
  const onboarding = page.onboarding
  const phases = onboarding?.phases ?? []
  const byKey = Object.fromEntries(phases.map((p) => [p.key, p]))
  const [now] = useState(() => Date.now())
  const current = currentPhase(phases, now)
  const journeyRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: journeyRef, offset: ['start 70%', 'end 60%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 })
  const reduce = useReducedMotion()
  const cs = onboarding?.cs
  const csWa = whatsappLink(cs?.whatsapp, `مرحبًا، معكم ${page.company}. لدينا استفسار عن رحلة التهيئة.`)
  const currentStage = STAGES.find((s) => s.key === current)

  return (
    <>
      <section className="cp-hero cp-hero--onb">
        <div className="cp-hero__glow" aria-hidden="true" />
        <div className="cp-wrap cp-hero__grid">
          <div className="cp-hero__copy">
            <motion.p className="cp-eyebrow" initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <PartyPopper size={15} aria-hidden="true" /> رحلة التهيئة
            </motion.p>
            <h1 className="cp-hero__title">
              <span className="cp-hero__hello">مرحبًا بكم شركاء،</span>
              <TypeIn text={page.company} className="cp-hero__company" />
            </h1>
            <motion.p
              className="cp-hero__lead"
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5 }}
            >
              سعداء بانضمامكم لأكاديمية المبيعات. هذي صفحتكم الخاصة: فيها كل مراحل التهيئة بمواعيدها، وما نحتاجه منكم، ومن تتواصلون معه في كل خطوة.
            </motion.p>
          </div>
          <motion.aside
            className="cp-hero__card"
            initial={reduce ? false : { opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="cp-hero__card-head">
              <span>ملخص الاشتراك</span>
              {page.quote_number ? <span className="cp-chip cp-chip--coral">#{page.quote_number}</span> : null}
            </div>
            <dl className="cp-summary">
              <div>
                <dt>المستخدمون</dt>
                <dd>{page.offer.users}</dd>
              </div>
              <div>
                <dt>المدة</dt>
                <dd>{yearsText(page.offer.years)}</dd>
              </div>
              {onboarding?.won_at ? (
                <div>
                  <dt>تاريخ البدء</dt>
                  <dd>{arDate(onboarding.won_at)}</dd>
                </div>
              ) : null}
            </dl>
            {currentStage ? (
              <div className="cp-now">
                <span className="cp-now__pulse" aria-hidden="true" />
                <span>
                  نحن الآن في: <strong>{currentStage.title}</strong>
                </span>
              </div>
            ) : null}
            {onboarding?.template_url ? (
              <a className="cp-btn cp-btn--ink cp-btn--block" href="#data">
                الخطوة التالية: نموذج البيانات
              </a>
            ) : null}
          </motion.aside>
        </div>
      </section>

      {/* ------------------------------------------------------------------ timeline chart */}
      {phases.length ? (
        <section className="cp-section cp-section--cream">
          <div className="cp-wrap">
            <Reveal>
              <p className="cp-kicker">بالتواريخ</p>
              <h2 className="cp-h2">الجدول الزمني لرحلتكم</h2>
              <p className="cp-lead">محسوب من تاريخ اعتماد الاتفاقية. نحدّثه معكم إذا تغيّر أي موعد.</p>
            </Reveal>
            <Reveal className="cp-card">
              <Gantt phases={phases} />
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------------------------ journey */}
      <section className="cp-section">
        <div className="cp-wrap">
          <Reveal>
            <p className="cp-kicker">خطوة بخطوة</p>
            <h2 className="cp-h2">مراحل التهيئة</h2>
          </Reveal>
          <div className="cp-journey" ref={journeyRef}>
            <div className="cp-journey__rail" aria-hidden="true">
              <motion.div className="cp-journey__fill" style={{ scaleY: reduce ? 1 : progress }} />
            </div>
            {STAGES.map((stage) => {
              const phase = byKey[stage.key] as Phase | undefined
              const state = !phase ? '' : now > day(phase.end) + DAY / 2 ? 'is-done' : stage.key === current ? 'is-now' : ''
              return (
                <Reveal key={stage.key} className={`cp-stage ${state}`}>
                  <span className="cp-stage__no" aria-hidden="true">
                    {stage.no}
                  </span>
                  <div className="cp-stage__body">
                    <div className="cp-stage__meta">
                      {stage.badge ? <span className="cp-chip">{stage.badge}</span> : null}
                      {phase ? (
                        <span className="cp-stage__date">
                          {arShortDate(phase.start)}
                          {phase.end !== phase.start ? ` – ${stage.key === 'review' ? 'طوال الاشتراك' : arShortDate(phase.end)}` : ''}
                        </span>
                      ) : null}
                      {state === 'is-now' ? <span className="cp-chip cp-chip--coral">الآن</span> : null}
                      {state === 'is-done' ? <span className="cp-chip cp-chip--done">مكتملة</span> : null}
                    </div>
                    <h3 className="cp-stage__title">{stage.title}</h3>
                    <p className="cp-stage__en" dir="ltr">
                      {stage.en}
                    </p>
                    <p className="cp-stage__lead">{stage.lead}</p>
                    {stage.items.length > 1 || stage.items[0]?.text ? (
                      <div className={`cp-items cp-items--${Math.min(stage.items.length, 4)}`}>
                        {stage.items.map((item) => (
                          <div className="cp-item" key={item.title}>
                            <item.icon size={22} aria-hidden="true" />
                            <strong>{item.title}</strong>
                            {item.en ? (
                              <span className="cp-item__en" dir="ltr">
                                {item.en}
                              </span>
                            ) : null}
                            {item.text ? <span>{item.text}</span> : null}
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {stage.note ? (
                      <div className="cp-note">
                        <stage.note.icon size={22} aria-hidden="true" />
                        <div>
                          <strong>{stage.note.title}</strong>
                          <span>{stage.note.text}</span>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ data template */}
      {onboarding?.template_url ? (
        <section className="cp-section cp-section--ink" id="data">
          <div className="cp-wrap cp-data">
            <Reveal className="cp-data__copy">
              <p className="cp-kicker cp-kicker--coral">المطلوب منكم في المرحلة الأولى</p>
              <h2 className="cp-h2">نموذج البيانات المطلوبة</h2>
              <p className="cp-lead cp-lead--ink">
                ملف واحد بأربع أوراق: الموظفون، الوصف الوظيفي، الجدارات، وتقييم مؤشرات الأداء لآخر 3 أشهر. عبّوه وأرسلوه لنا بالرد على بريد التهيئة أو
                لمسؤول حسابكم.
              </p>
              <a className="cp-btn cp-btn--coral cp-btn--lg" href={onboarding.template_url} download>
                <Download size={18} aria-hidden="true" /> تنزيل نموذج البيانات المطلوبة
              </a>
            </Reveal>
            <Reveal className="cp-sheets" delay={0.1}>
              {['الموظفون', 'الوصف الوظيفي', 'الجدارات', 'تقييم KPIs'].map((name, i) => (
                <motion.div
                  key={name}
                  className="cp-sheet"
                  initial={reduce ? false : { opacity: 0, y: 18, rotate: (i - 1.5) * 3 }}
                  whileInView={{ opacity: 1, y: 0, rotate: (i - 1.5) * 2 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.1 + i * 0.1 }}
                >
                  <FileSpreadsheet size={22} aria-hidden="true" />
                  <span>{name}</span>
                </motion.div>
              ))}
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------------------------ contacts */}
      <section className="cp-section">
        <div className="cp-wrap cp-contacts">
          {cs ? (
            <Reveal className="cp-card cp-cs">
              <Headset size={26} aria-hidden="true" />
              <h2 className="cp-h3">{cs.name}</h2>
              <p className="cp-card__sub">معكم على مدار الساعة لأي سؤال عن المنصة أو الخطة أو المواعيد.</p>
              <div className="cp-rep__actions">
                {csWa ? (
                  <a className="cp-btn cp-btn--coral" href={csWa} target="_blank" rel="noopener noreferrer">
                    <MessageCircle size={17} aria-hidden="true" /> واتساب
                  </a>
                ) : null}
                {cs.email ? (
                  <a className="cp-btn cp-btn--ghost-dark" href={`mailto:${cs.email}`}>
                    <Mail size={17} aria-hidden="true" /> {cs.email}
                  </a>
                ) : null}
              </div>
            </Reveal>
          ) : null}
          {page.rep ? (
            <Reveal className="cp-card" delay={0.1}>
              <RepCard rep={page.rep} tone="light" message={`مرحبًا ${page.rep.name}، معكم ${page.company} بخصوص رحلة التهيئة.`} />
            </Reveal>
          ) : null}
        </div>
      </section>
    </>
  )
}
