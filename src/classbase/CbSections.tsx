import {
  BookOpenCheck,
  Bot,
  Check,
  Clock,
  Gauge,
  GraduationCap,
  Network,
  Quote,
  Radio,
  Route,
  Scale,
  Sparkles,
  Stethoscope,
  Truck,
  X,
  type LucideIcon,
} from 'lucide-react'
import type { ComponentType, CSSProperties } from 'react'
import { ai, heroDemoSteps, how, visibleAiTabs } from '../content/ar'
import type { HeroDemoKind } from '../content/ar'
import { useCardStack } from '../motion/useCardStack'
import { useInViewAutoplay } from '../motion/useInViewAutoplay'
import { useLoop } from '../motion/useLoop'
import { Reveal } from '../motion/Reveal'
import { compareIcons, HIDDEN_COMPARE_ROWS } from '../sections/how/compare/registry'
import { aiMinis, compareMinis } from '../sections/minis/registry'
import { LearnMore } from '../ui/LearnMore'
import { SecHead } from '../ui/SecHead'
import { CoachStepMini, DashStepMini, GapsStepMini, PathStepMini, TrainingStepMini } from './CbStepMinis'
import './cb-minis.css'

/*
 * On this page the steps table, the compare tabs and the AI cards are replaced by the earlier home version: grids of tiles,
 * each with a small looping mini demo (sections/minis) that plays only while it is on screen.
 * The home page keeps its tabs; these copies live here so nothing on `/` changes.
 */

/** The home rows of `how.compare` (client, 2026-12-02), minus the rows hidden everywhere. */
const COMPARE_ROWS = [0, 1, 2, 3, 5].filter((row) => !HIDDEN_COMPARE_ROWS.includes(row))

function CompareTile({ index }: { index: number }) {
  const { ref, paused } = useInViewAutoplay<HTMLElement>({ threshold: 0.25 })
  const { Mini, ms } = compareMinis[index]
  const run = useLoop(paused, ms)
  const [label, traditional, mastery] = how.compare[index]
  const Icon = compareIcons[index] ?? Clock

  return (
    <article className="cmp-tile" ref={ref} role="listitem">
      <h4 className="cmp-tile__title">
        <span className="cmp-tile__icon">
          <Icon aria-hidden="true" />
        </span>
        {label}
      </h4>
      <p className="cmp-tile__old">
        <X aria-hidden="true" />
        <s>{traditional}</s>
      </p>
      <p className="cmp-tile__new">
        <Check aria-hidden="true" />
        {mastery}
      </p>
      <div className="cmp-tile__demo" aria-hidden="true">
        {run >= 0 ? <Mini key={run} /> : null}
      </div>
    </article>
  )
}

const deliveryIcons = { clock: Clock, live: Radio, spark: Sparkles } as const

/** One mini per demo step (heroDemoSteps order), with how long it holds before replaying (ms). */
const stepMinis: Record<HeroDemoKind, { Mini: ComponentType; ms: number; Icon: LucideIcon }> = {
  gaps: { Mini: GapsStepMini, ms: 5200, Icon: Stethoscope },
  path: { Mini: PathStepMini, ms: 5400, Icon: Route },
  training: { Mini: TrainingStepMini, ms: 5200, Icon: GraduationCap },
  sim: { Mini: CoachStepMini, ms: 5000, Icon: Bot },
  dash: { Mini: DashStepMini, ms: 5000, Icon: Gauge },
}

function StepTile({ step }: { step: (typeof heroDemoSteps)[number] }) {
  const { ref, paused } = useInViewAutoplay<HTMLElement>({ threshold: 0.25 })
  const { Mini, ms, Icon } = stepMinis[step.kind]
  const run = useLoop(paused, ms)

  return (
    <article className="cmp-tile cb-step" ref={ref} role="listitem">
      <h4 className="cmp-tile__title">
        <span className="cmp-tile__icon">
          <Icon aria-hidden="true" />
        </span>
        {step.pill}
      </h4>
      <p className="cb-step__prompt">
        <Sparkles aria-hidden="true" />«{step.prompt}»
      </p>
      <div className="cmp-tile__demo" aria-hidden="true">
        {run >= 0 ? <Mini key={run} /> : null}
      </div>
    </article>
  )
}

/** «من التشخيص إلى الأثر», as on `/` but with step tiles for the demo table and a grid for the compare tabs. */
export function CbHowWeWork({ sectionIndex = '04' }: { sectionIndex?: string } = {}) {
  const deliveryRef = useCardStack<HTMLDivElement>({ breakpoint: 767 })

  return (
    <section className="section how" id="how">
      <div className="ma-container">
        <SecHead index={sectionIndex} title={how.title} lead={how.lead} />

        <div className="cmp-grid cb-steps-grid" role="list" aria-label="خطوات العمل">
          {heroDemoSteps.map((step) => (
            <StepTile step={step} key={step.kind} />
          ))}
        </div>

        <div className="delivery">
          <div className="delivery__head">
            <h3>
              <Truck aria-hidden="true" />
              {how.deliveryTitle}
            </h3>
          </div>
          <div className="delivery__grid stack" ref={deliveryRef}>
            {how.delivery.map((item, index) => {
              const Icon = deliveryIcons[item.icon]
              return (
                <div className="stack__item" key={item.title}>
                  <Reveal className="stack__card" delay={index * 0.05}>
                    <article className="delivery-card">
                      <span className="delivery-card__icon">
                        <Icon aria-hidden="true" />
                      </span>
                      <h4>{item.title}</h4>
                      <p>{item.body}</p>
                    </article>
                  </Reveal>
                </div>
              )
            })}
          </div>
        </div>

        <div className="compare">
          <div className="compare__head">
            <h3>
              <Scale aria-hidden="true" />
              {how.compareTitle}
            </h3>
          </div>
          <div className="cmp-grid cb-cmp-grid" role="list" aria-label="أبعاد المقارنة">
            {COMPARE_ROWS.map((index) => (
              <CompareTile index={index} key={how.compare[index][0]} />
            ))}
          </div>
        </div>

        <LearnMore page="how" />
      </div>
    </section>
  )
}

const aiIcons: Record<(typeof ai.tabs)[number]['id'], LucideIcon> = { sim: Bot, lesson: BookOpenCheck, mcp: Network }

function AiTile({ tab }: { tab: (typeof ai.tabs)[number] }) {
  const { ref, paused } = useInViewAutoplay<HTMLElement>({ threshold: 0.3 })
  const { Mini, ms } = aiMinis[tab.id]
  const run = useLoop(paused, ms)
  const Icon = aiIcons[tab.id]

  return (
    <article className="aix-tile" ref={ref} role="listitem">
      <p className="aix-stage__kicker">
        <Icon aria-hidden="true" />
        {tab.label}
      </p>
      <h3 className="aix-tile__title">
        {tab.title}
        {/* «أدر أكاديميتك من خلال …» needs its ending: the assistants it connects to. */}
        {tab.id === 'mcp' ? (
          <span dir="ltr" className="aix-tile__models">
            {' '}
            {ai.models.map((model) => model.name).join(' · ')}
          </span>
        ) : null}
      </h3>
      <p className="aix-tile__sub">{tab.short}</p>
      <div className="aix-tile__demo" aria-hidden="true">
        {run >= 0 ? <Mini key={run} /> : null}
      </div>
    </article>
  )
}

/** «الذكاء الاصطناعي» as a grid of the visible capabilities, each with its mini demo. */
export function CbAI({ sectionIndex = '07' }: { sectionIndex?: string } = {}) {
  return (
    <section className="section ai aix" id="ai">
      <div className="ma-container">
        <SecHead index={sectionIndex} title={ai.title} lead={ai.lead} />

        <div
          className="aix-grid cb-aix-grid"
          role="list"
          aria-label="حلول الذكاء الاصطناعي"
          style={{ '--cols': visibleAiTabs.length } as CSSProperties}
        >
          {visibleAiTabs.map((tab) => (
            <AiTile tab={tab} key={tab.id} />
          ))}
        </div>

        <p className="ai__extra">
          <Quote size={14} aria-hidden="true" className="ai__extra-icon" />
          {ai.extra}
        </p>

        <LearnMore page="ai" />
      </div>
    </section>
  )
}
