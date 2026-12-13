import NumberFlow from '@number-flow/react'
import {
  Briefcase,
  Building2,
  CircleX,
  Headset,
  Mail,
  MapPin,
  MessageCircle,
  Pause,
  Phone,
  Play,
  Store,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { markBehavior, track } from '@/lib/tracking'
import { gaps } from '../../content/ar'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { cn } from '../../lib/cx'
import { GlassText } from '../../motion/GlassText'
import { useInViewAutoplay } from '../../motion/useInViewAutoplay'
import { SectionCta } from '../../ui/SectionCta'

type Group = (typeof gaps.groups)[number]
type GroupKey = Group['key']
type Card = Group['cards'][number]
type Msg = { who: 'customer' | 'team' | 'event'; name?: string; text: string; marked?: boolean }
type Channel = keyof typeof gaps.channels

const groupIcons = { sales: Briefcase, service: Headset } as const
const channelIcons: Record<Channel, LucideIcon> = {
  store: Store,
  phone: Phone,
  field: MapPin,
  chat: MessageCircle,
  callcenter: Headset,
  branch: Building2,
  email: Mail,
}

/** How long each gap stays on screen (its progress segment fills meanwhile), and the outcome. */
const HOLD_MS = 4600
const HOLD_END_MS = 4200
/** The meter before any gap, then after each one; the outcome takes it to zero. */
const LEVELS = [100, 76, 53, 31, 14] as const

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']
const ar = (n: number) => String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)])

const groupOf = (key: GroupKey) => gaps.groups.find((item) => item.key === key) ?? gaps.groups[0]
const channelOf = (card: Card) => card.channel as Channel

/**
 * «العميل وصل إلى فريقك… وخرج بدون صفقة» — a self-playing diptych: the pain on one
 * side, and on the other the journey of one opportunity through four moments, each in
 * its own channel (showroom, phone, field, chat…), because the gap is in the team, not
 * the channel. Every gap lowers the meter until the outcome. It starts the first time it
 * scrolls into view, pauses off-screen, on a hidden tab or by the pause button, and
 * holds still under reduced motion.
 */
export function Gaps(_props: { sectionIndex?: string } = {}) {
  const reduce = usePrefersReducedMotion()
  const { ref: stageRef, inView, paused: offscreen } = useInViewAutoplay<HTMLDivElement>({ threshold: 0.35 })
  const [groupKey, setGroupKey] = useState<GroupKey>('sales')
  const [step, setStep] = useState(0)
  const [run, setRun] = useState(0)
  const [started, setStarted] = useState(false)
  const [userPaused, setUserPaused] = useState(false)

  if (inView && !started) setStarted(true)

  const paused = offscreen || userPaused
  const pausedRef = useRef(paused)
  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  const group = groupOf(groupKey)
  const gapCount = group.cards.length
  const isOutcome = step >= gapCount
  const card = isOutcome ? null : group.cards[step]
  const holding = started && !reduce
  const level = isOutcome ? 0 : (LEVELS[step + 1] ?? 0)

  // One step: wait out its hold (paused time does not count), then move on.
  useEffect(() => {
    if (!started || reduce) return
    const lastGap = step >= groupOf(groupKey).cards.length
    let left = lastGap ? HOLD_END_MS : HOLD_MS
    const id = window.setInterval(() => {
      if (pausedRef.current) return
      left -= 100
      if (left > 0) return
      window.clearInterval(id)
      if (!lastGap) {
        setStep(step + 1)
      } else {
        const index = gaps.groups.findIndex((item) => item.key === groupKey)
        setGroupKey(gaps.groups[(index + 1) % gaps.groups.length].key)
        setStep(0)
      }
    }, 100)
    return () => window.clearInterval(id)
  }, [started, reduce, groupKey, step, run])

  const goTo = (next: number) => {
    setStep(next)
    setRun((r) => r + 1)
  }

  return (
    <section className="section gaps" id="problem" aria-labelledby="gaps-title">
      <div className="ma-container">
        <header className="gaps-head">
          <span className="gaps-head__kicker">
            <TriangleAlert aria-hidden="true" />
            أين تضيع الصفقة؟
          </span>
          <h2 className="ma-sechead__title gaps-head__title" id="gaps-title">
            <GlassText>{gaps.title}</GlassText>
            <span className="ma-sechead__mark">{gaps.titleMark}</span>
          </h2>
          <p className="gaps-head__lead">{gaps.body}</p>
        </header>

        <div
          className="gaps-board gaps-stage"
          ref={stageRef}
          data-paused={paused ? 'true' : 'false'}
          style={{ '--hold': `${isOutcome ? HOLD_END_MS : HOLD_MS}ms` } as CSSProperties}
        >
          <div className="gaps-board__bar">
            <ToggleGroup
              type="single"
              value={groupKey}
              onValueChange={(value) => {
                if (!value || value === groupKey) return
                setGroupKey(value as GroupKey)
                goTo(0)
              }}
              className="gaps-switch"
              aria-label="اختر نوع الفجوات"
            >
              {gaps.groups.map((item) => {
                const Icon = groupIcons[item.key]
                return (
                  <ToggleGroupItem
                    value={item.key}
                    key={item.key}
                    showCheck={false}
                    className="gaps-switch__tab"
                    onClick={() => {
                      const tab = item.key === 'service' ? 'cs' : 'sales'
                      track('gap_tab_click', { tab })
                      markBehavior(tab === 'cs' ? 'gap_cs' : 'gap_sales')
                    }}
                  >
                    <Icon aria-hidden="true" />
                    {item.label}
                  </ToggleGroupItem>
                )
              })}
            </ToggleGroup>

            <div className="gaps-progress">
              <span className="gaps-progress__label" aria-live="polite">
                {isOutcome ? 'النتيجة' : `الفجوة ${ar(step + 1)} من ${ar(gapCount)}`}
              </span>
              <div className="gaps-progress__bar">
                {group.cards.map((item, k) => (
                  <button
                    type="button"
                    key={`${item.title}-${k === step ? run : 0}`}
                    aria-label={`الفجوة ${ar(k + 1)}`}
                    aria-current={k === step ? 'step' : undefined}
                    className={cn(
                      'gaps-progress__seg',
                      (k < step || isOutcome) && 'is-full',
                      k === step && holding && 'is-holding',
                    )}
                    onClick={() => goTo(k)}
                  >
                    <i />
                  </button>
                ))}
              </div>
              {reduce ? null : (
                <button
                  type="button"
                  className="gaps-play"
                  aria-pressed={userPaused}
                  aria-label={userPaused ? 'تشغيل' : 'إيقاف مؤقت'}
                  onClick={() => setUserPaused((value) => !value)}
                >
                  {userPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
                </button>
              )}
            </div>
          </div>

          <div className="gaps-board__body">
            <div className={cn('gaps-pain-panel', isOutcome && 'is-outcome')}>
              <div className="gaps-pain-wrap">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.div
                    className={cn('gaps-pain', isOutcome && 'is-outcome')}
                    key={`${groupKey}-${step}`}
                    initial={reduce ? false : { opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: 0.12 } }}
                    exit={reduce ? undefined : { opacity: 0, y: -22, transition: { duration: 0.3, ease: [0.7, 0, 0.84, 0] } }}
                  >
                    <span className="gaps-pain__num" aria-hidden="true">
                      {isOutcome ? (
                        <CircleX />
                      ) : (
                        <>
                          {ar(step + 1)}
                          <small>/ {ar(gapCount)}</small>
                        </>
                      )}
                    </span>
                    {card ? <span className="gaps-pain__stage">{card.stage}</span> : null}
                    <h3>{card ? card.title : group.outcome}</h3>
                    {card ? <p>{card.body}</p> : null}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="gaps-meter" style={{ '--level': level / 100 } as CSSProperties} data-tone={level > 60 ? 'good' : level > 25 ? 'mid' : 'low'}>
                <div className="gaps-meter__row">
                  <span>{group.meter}</span>
                  <b dir="ltr">
                    <NumberFlow value={level} locales="en-US" />%
                  </b>
                </div>
                <span className="gaps-meter__track">
                  <i />
                </span>
              </div>
            </div>

            <figure className="gaps-journey-col">
              <div className={cn('gaps-journey', isOutcome && 'is-lost')}>
                <div className="gaps-journey__head">
                  <span className="gaps-journey__title">
                    {(() => {
                      const Icon = groupIcons[group.key]
                      return <Icon aria-hidden="true" />
                    })()}
                    {group.journey}
                  </span>
                  <AnimatePresence mode="popLayout" initial={false}>
                    {card ? (
                      <motion.span
                        className="gaps-channel"
                        key={`${groupKey}-${step}`}
                        initial={reduce ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? undefined : { opacity: 0, y: -8 }}
                        transition={{ duration: 0.3 }}
                      >
                        {(() => {
                          const Icon = channelIcons[channelOf(card)]
                          return <Icon aria-hidden="true" />
                        })()}
                        {gaps.channels[channelOf(card)]}
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </div>

                <ol className="gaps-moments">
                  {group.cards.map((item, k) => {
                    const Icon = channelIcons[channelOf(item)]
                    const state = isOutcome || k < step ? 'is-done' : k === step ? 'is-current' : 'is-next'
                    return (
                      <li className={cn('gaps-moment', state)} key={`${groupKey}-${item.title}`}>
                        <span className="gaps-moment__dot" aria-hidden="true">
                          {state === 'is-next' ? <Icon /> : <TriangleAlert />}
                        </span>
                        <div className="gaps-moment__body">
                          <div className="gaps-moment__top">
                            <b>{item.stage}</b>
                            <small>
                              <Icon aria-hidden="true" />
                              {gaps.channels[channelOf(item)]}
                            </small>
                          </div>
                          <AnimatePresence initial={false}>
                            {state === 'is-current' ? (
                              <motion.div
                                className="gaps-moment__lines"
                                key={`${groupKey}-${k}-${run}`}
                                initial={reduce ? false : { opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={reduce ? undefined : { opacity: 0, height: 0 }}
                                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                              >
                                {(item.msgs as readonly Msg[]).map((msg, i) => (
                                  <MomentLine msg={msg} delay={reduce ? 0 : 0.35 + i * 0.7} key={i} />
                                ))}
                              </motion.div>
                            ) : null}
                          </AnimatePresence>
                        </div>
                        {state === 'is-next' ? null : <span className="gaps-moment__tag">فجوة</span>}
                      </li>
                    )
                  })}
                </ol>

                <AnimatePresence initial={false}>
                  {isOutcome ? (
                    <motion.div
                      className="gaps-journey__end"
                      initial={reduce ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0 }}
                      transition={{ duration: 0.35, delay: 0.15 }}
                    >
                      <CircleX aria-hidden="true" />
                      {group.end}
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
              <figcaption className="gaps-journey__caption">
                مثال توضيحي · الفجوة نفسها تتكرر في المعرض والميدان والهاتف والمحادثة
              </figcaption>
            </figure>
          </div>
        </div>

        <p className="gaps__close">
          <TriangleAlert aria-hidden="true" />
          <span>
            {gaps.closeLead} <em>{gaps.closeMark}</em>
          </span>
        </p>
        <SectionCta place="gaps" className="section-cta--after-close" />
      </div>
    </section>
  )
}

/** One line of the moment: who said it (or what happened), the gap itself underlined in coral. */
function MomentLine({ msg, delay }: { msg: Msg; delay: number }) {
  const enter = { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3, delay } }
  if (msg.who === 'event') {
    return (
      <motion.p className="gaps-line gaps-line--event" {...enter}>
        {msg.text}
      </motion.p>
    )
  }
  return (
    <motion.p className={cn('gaps-line', `gaps-line--${msg.who}`, msg.marked && 'is-marked')} {...enter}>
      <span className="gaps-line__who">{msg.name}</span>
      <q>{msg.text}</q>
    </motion.p>
  )
}
