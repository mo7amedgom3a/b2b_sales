import { Briefcase, Headset, TrendingDown, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { gaps } from '../../content/ar'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { useInViewAutoplay } from '../../motion/useInViewAutoplay'
import { SecHead } from '../../ui/SecHead'
import { GapCard } from './GapCard'

type GroupKey = (typeof gaps.groups)[number]['key']

const groupIcons = { sales: Briefcase, service: Headset } as const

/** Autoplay dwell per tab. Matches the tab progress bar in gaps.css. */
const DWELL_MS = 9000

/**
 * «الفرصة تصل إلى فريقك… ثم تخرج بدون صفقة» — the leak story.
 * A lead (or a customer conversation) travels a four-station pipeline; at every
 * gap it shrinks and a drop falls, until it leaves without a deal. Tabs switch
 * between sales and customer-service gaps, autoplaying every 9s while on-screen.
 * The whole timeline is CSS: it starts the first time the stage scrolls into view,
 * pauses off-screen, and replays on every tab switch (the scene is re-keyed).
 */
export function Gaps({ sectionIndex = '02' }: { sectionIndex?: string } = {}) {
  const reduce = usePrefersReducedMotion()
  const [active, setActive] = useState<GroupKey>('sales')
  const [still, setStill] = useState(false)
  const [played, setPlayed] = useState(false)
  const { ref: stageRef, inView, paused } = useInViewAutoplay<HTMLDivElement>({ threshold: 0.3 })

  // Latch "has been seen" (derived during render, no extra effect pass).
  if (inView && !played) setPlayed(true)

  // Pausable 9s autoplay: keeps the remaining time across off-screen pauses so it
  // stays in step with the CSS progress bar (which is paused at the same moments).
  const remaining = useRef(DWELL_MS)
  useEffect(() => {
    remaining.current = DWELL_MS
  }, [active])
  useEffect(() => {
    if (!played || paused || still || reduce) return
    const started = performance.now()
    const timer = window.setTimeout(() => {
      setActive((current) => {
        const index = gaps.groups.findIndex((group) => group.key === current)
        return gaps.groups[(index + 1) % gaps.groups.length]?.key ?? current
      })
    }, remaining.current)
    return () => {
      window.clearTimeout(timer)
      remaining.current = Math.max(0, remaining.current - (performance.now() - started))
    }
  }, [active, played, paused, still, reduce])

  const group = gaps.groups.find((item) => item.key === active) ?? gaps.groups[0]

  return (
    <section
      className="section gaps"
      id="problem"
      data-play={played ? 'true' : 'false'}
      data-paused={played && paused ? 'true' : 'false'}
    >
      <div className="ma-container gaps__wrap">
        <SecHead
          index={sectionIndex}
          title={gaps.title}
          mark={gaps.titleMark}
          lead={gaps.body}
          icon={TrendingDown}
          center
        />

        <ToggleGroup
          type="single"
          value={active}
          onValueChange={(value) => {
            if (!value) return
            setStill(true)
            setActive(value as GroupKey)
          }}
          className={still || reduce ? 'gaps__tabs is-still' : 'gaps__tabs'}
          aria-label="اختر نوع الفجوات"
        >
          {gaps.groups.map((item) => {
            const Icon = groupIcons[item.key]
            return (
              <ToggleGroupItem value={item.key} key={item.key} showCheck={false} className="gaps__tab">
                <Icon aria-hidden="true" />
                {item.label}
              </ToggleGroupItem>
            )
          })}
        </ToggleGroup>

        <div className="gaps__stage" ref={stageRef}>
          {/* Re-keyed per tab so every CSS animation restarts from 0. */}
          <div className="gaps-scene" key={group.key} data-group={group.key}>
            <div className="gaps-scene__rail">
              <div className="gaps-track" aria-hidden="true">
                <span className="gaps-track__line" />
                <span className="gaps-track__fill" />
                <span className="gaps-track__token">{group.traveler}</span>
              </div>

              <ol className="gaps-stations" aria-label={group.label}>
                {group.cards.map((card, index) => (
                  <li className="gaps-station" key={card.title} style={{ '--i': index } as CSSProperties}>
                    <GapCard step={index + 1} title={card.title} body={card.body} />
                  </li>
                ))}
              </ol>
            </div>

            <p className="gaps-outcome">
              <X aria-hidden="true" strokeWidth={2.4} />
              <strong>{group.outcome}</strong>
            </p>
          </div>
        </div>

        <p className="gaps__close">
          {gaps.closeLead} <span>{gaps.closeMark}</span>
        </p>
      </div>
    </section>
  )
}
