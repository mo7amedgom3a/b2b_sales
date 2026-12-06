import { ArrowLeft, CalendarCheck, Check, Clock, PenTool, Radio, Rocket, Scale, Sparkles, Stethoscope, TrendingUp, Truck } from 'lucide-react'
import { how, pages } from '../../content/ar'
import type { HeroDemoKind } from '../../content/ar'
import { TopicGroupHead, TopicSection } from '../../landings/TopicSection'
import { TopicHero } from '../../landings/TopicHero'
import { TopicShell } from '../../landings/TopicShell'
import { SuccessBand } from '../../landings/SuccessBand'
import { Replay } from '../../motion/Replay'
import { Reveal } from '../../motion/Reveal'
import { Booking } from '../../sections/Booking'
import { DemoResult } from '../../sections/demo/DemoTable'
import { CompareCard } from '../../sections/how/compare/CompareCard'
import { compareIcons, HIDDEN_COMPARE_ROWS, scenes } from '../../sections/how/compare/registry'
import { SectionJump } from '../../ui/SectionJump'
import type { JumpItem } from '../../ui/SectionJump'

const copy = pages.how
const stepIcons = [Stethoscope, PenTool, Rocket, TrendingUp] as const
/** The product view that shows each step's output (the old demo's answers). */
const stepViews: readonly HeroDemoKind[] = ['gaps', 'path', 'training', 'dash']
const deliveryIcons = { clock: Clock, live: Radio, spark: Sparkles } as const

const stepId = (index: number) => `step-${index + 1}`
const compareId = (index: number) => `compare-${index + 1}`

const jumpItems: JumpItem[] = [
  ...how.steps.map((step, index) => ({ id: stepId(index), label: step.title, Icon: stepIcons[index] })),
  { id: 'delivery', label: how.deliveryTitle, Icon: Truck },
  { id: 'compare', label: 'مقارنة بالتقليدي', Icon: Scale },
  { id: 'booking', label: 'احجز جلسة', Icon: CalendarCheck },
]

/** How long a step view or comparison scene holds its finished state before it replays. */
const HOLD_MS = 1800

/** A product view framed like the demo answer card, replaying its animation while on screen. */
function StepFigure({ kind }: { kind: HeroDemoKind }) {
  return (
    <Replay className="tp-frame tp-frame--demo" every={6500}>
      {({ run }) => <DemoResult kind={kind} run={run} />}
    </Replay>
  )
}

/** One comparison scene, played on a loop while on screen (the tabbed version's timer is gone). */
function SceneOnView({ index }: { index: number }) {
  return (
    <Replay every={scenes[index].ms + HOLD_MS}>
      {({ run, paused }) => <CompareCard index={index} runKey={`${index}-${run}`} paused={paused} hideClaim />}
    </Replay>
  )
}

/** /how — the home «طريقة العمل» section with every step, mode and comparison as its own section. */
export default function HowPage() {
  return (
    <TopicShell page="how">
      <TopicHero
        eyebrow={copy.hero.eyebrow}
        title={copy.hero.title}
        mark={copy.hero.mark}
        lead={how.lead}
        stats={copy.hero.stats}
        firstSection="steps"
      />
      <SectionJump items={jumpItems} label={copy.jumpLabel} variant="nodes" />

      <TopicGroupHead id="steps" kicker={copy.stepsGroup.kicker} title={copy.stepsGroup.title} lead={copy.stepsGroup.lead} />
      {how.steps.map((step, index) => (
        <TopicSection
          key={step.num}
          id={stepId(index)}
          kicker={step.label}
          kickerIcon={stepIcons[index]}
          title={step.title}
          lead={step.body}
          flip={index % 2 === 1}
          band={index % 2 === 1}
          figure={<StepFigure kind={stepViews[index] ?? 'gaps'} />}
        >
          <ul className="tp-list">
            {step.features.map((feature) => {
              const [name, tagline] = feature as readonly [string, string?]
              return (
                <li key={name}>
                  <ArrowLeft aria-hidden="true" />
                  <span>
                    <b>{name}</b>
                    {tagline ? <> — {tagline}</> : null}
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="tp-output">
            <Check aria-hidden="true" />
            <span>
              <b>المخرج:</b> {step.output}
            </span>
          </p>
        </TopicSection>
      ))}

      <TopicSection id="delivery" kicker="طرق التدريب" kickerIcon={Truck} title={how.deliveryTitle} lead={copy.deliveryLead} stacked>
        <div className="tp-cards">
          {how.delivery.map((item, index) => {
            const Icon = deliveryIcons[item.icon]
            return (
              <Reveal key={item.title} delay={index * 0.06}>
                <article className="delivery-card">
                  <span className="delivery-card__icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              </Reveal>
            )
          })}
        </div>
      </TopicSection>

      <TopicGroupHead id="compare" kicker={copy.compareGroup.kicker} title={how.compareTitle} lead={copy.compareGroup.lead} />
      {how.compare.map(([dim, traditional, mastery], index) => {
        if (HIDDEN_COMPARE_ROWS.includes(index)) return null
        const Icon = compareIcons[index]
        const shown = how.compare.slice(0, index).filter((_, i) => !HIDDEN_COMPARE_ROWS.includes(i)).length
        return (
          <TopicSection
            key={dim}
            id={compareId(index)}
            kicker={dim}
            kickerIcon={Icon}
            title={mastery}
            flip={shown % 2 === 1}
            band={shown % 2 === 0}
            figure={<SceneOnView index={index} />}
          >
            <p className="tp-was">
              <span className="tp-was__tag">{copy.compareWas}</span>
              <s>{traditional}</s>
            </p>
          </TopicSection>
        )
      })}

      <SuccessBand />
      <Booking />
    </TopicShell>
  )
}
