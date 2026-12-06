import type { LucideIcon } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { useEffect, useRef } from 'react'
import { cn } from '../lib/cx'

export type TabRailItem = { key: string; label: string; Icon: LucideIcon }

/**
 * Time left on the active tab: a CSS run of `ms` (re-keyed by `runKey`), a live 0..1
 * `progress`, or `scroll`: the share of the tab scrolled through (`--step-progress`,
 * set by useScrollSteps on an ancestor).
 */
type Timer = { paused: boolean } & ({ ms: number; runKey: string } | { progress: number } | { scroll: true })

type Props = {
  items: readonly TabRailItem[]
  active: number
  onSelect: (index: number) => void
  /** Accessible name of the tab list. */
  label: string
  /** Id of the tab panel the tabs control. */
  controls: string
  /** Unique per rail: tab ids and the card's shared-layout id derive from it. */
  id: string
  timer?: Timer | null
  className?: string
}

/**
 * Tile tabs: a row of equal-width soft tiles; the active one lifts into a
 * white card (it slides between tiles) with the brand-gradient icon and a
 * coral countdown along its foot. Real ARIA tabs with roving focus — arrows
 * (RTL-aware), Home and End. A row that overflows (phones) scrolls the active
 * tile into the middle.
 */
export function TabRail({ items, active, onSelect, label, controls, id, timer, className }: Props) {
  const reduce = useReducedMotion()
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const list = listRef.current
    const item = list?.children[active] as HTMLElement | undefined
    if (!list || !item || list.scrollWidth <= list.clientWidth) return
    list.scrollTo({ left: item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' })
  }, [active, reduce])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    const moves: Record<string, number> = {
      ArrowDown: active + 1,
      ArrowUp: active - 1,
      ArrowLeft: rtl ? active + 1 : active - 1,
      ArrowRight: rtl ? active - 1 : active + 1,
      Home: 0,
      End: items.length - 1,
    }
    const target = moves[event.key]
    if (target === undefined) return
    event.preventDefault()
    const next = (target + items.length) % items.length
    onSelect(next)
    ;(listRef.current?.children[next] as HTMLElement | undefined)?.focus()
  }

  return (
    <div
      className={cn('trail', className)}
      role="tablist"
      aria-label={label}
      ref={listRef}
      onKeyDown={onKeyDown}
      style={{ '--trail-count': items.length } as CSSProperties}
    >
      {items.map(({ key, label: text, Icon }, index) => {
        const isActive = index === active
        return (
          <button
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={isActive}
            aria-controls={controls}
            tabIndex={isActive ? 0 : -1}
            className={cn('trail__tab', isActive && 'is-active')}
            key={key}
            onClick={() => onSelect(index)}
          >
            {isActive ? (
              <motion.span
                layoutId={`${id}-card`}
                className="trail__card"
                transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 38, mass: 0.8 }}
                aria-hidden="true"
              >
                {timer && !reduce ? (
                  'scroll' in timer ? (
                    <span className="trail__timer trail__timer--scroll" />
                  ) : 'ms' in timer ? (
                    <span
                      className="trail__timer"
                      key={timer.runKey}
                      style={{ animationDuration: `${timer.ms}ms`, animationPlayState: timer.paused ? 'paused' : 'running' }}
                    />
                  ) : (
                    <span className="trail__timer trail__timer--live" style={{ transform: `scaleX(${timer.progress})` }} />
                  )
                ) : null}
              </motion.span>
            ) : null}
            <span className="trail__icon" aria-hidden="true">
              <Icon />
            </span>
            <span className="trail__label">{text}</span>
          </button>
        )
      })}
    </div>
  )
}
