import type { LucideIcon } from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useActiveSection } from '../hooks/useActiveSection'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { cn } from '../lib/cx'

export type JumpItem = { id: string; label: string; Icon?: LucideIcon }

type SectionJumpProps = {
  items: readonly JumpItem[]
  label: string
  /**
   * `chips` (default): a row of pills. `nodes`: round icon nodes joined by an
   * animated wavy line, drawn in coral up to the section in view (/how).
   */
  variant?: 'chips' | 'nodes'
}

type Curve = { width: number; height: number; segments: string[]; full: string }

/** Wave height of the connector between two nodes (px). */
const WAVE = 15

/**
 * S-curves through the node centres, alternating up and down, so the line reads as
 * one continuous wave. One path per gap (drawn in coral as the reader passes it).
 */
function buildCurve(points: { x: number; y: number }[]): Pick<Curve, 'segments' | 'full'> {
  const segments = points.slice(1).map((end, index) => {
    const start = points[index]
    const dx = end.x - start.x
    const lift = index % 2 === 0 ? -WAVE : WAVE
    return `M ${start.x} ${start.y} C ${start.x + dx * 0.35} ${start.y + lift}, ${start.x + dx * 0.65} ${end.y - lift}, ${end.x} ${end.y}`
  })
  const full = segments.map((segment, index) => (index === 0 ? segment : segment.replace(/^M [^C]+/, ''))).join(' ')
  return { segments, full }
}

/**
 * What used to be tabs, as a sticky row of anchors to the page's sections. The
 * item of the section in view is highlighted and kept scrolled into the row.
 */
export function SectionJump({ items, label, variant = 'chips' }: SectionJumpProps) {
  const ids = useMemo(() => items.map((item) => item.id), [items])
  const active = useActiveSection(ids)
  const activeIndex = ids.indexOf(active)
  const rowRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const reduce = usePrefersReducedMotion()
  const [curve, setCurve] = useState<Curve | null>(null)
  const nodes = variant === 'nodes'

  useEffect(() => {
    const row = rowRef.current
    const item = row?.querySelector<HTMLElement>(`[data-jump="${active}"]`)
    if (!active || !row || !item || row.scrollWidth <= row.clientWidth) return
    // Scroll the row only (never the page) so the active item stays visible on phones.
    // Instant on purpose: a smooth nested scroll cancels the page's smooth anchor
    // scroll in Chrome, so a «#booking» jump would stop after the first section.
    const rowBox = row.getBoundingClientRect()
    const itemBox = item.getBoundingClientRect()
    row.scrollLeft += itemBox.left + itemBox.width / 2 - (rowBox.left + rowBox.width / 2)
  }, [active])

  // Nodes: measure their centres (relative to the scrolling track) and draw the wave through them.
  useLayoutEffect(() => {
    if (!nodes) return
    const track = trackRef.current
    if (!track) return
    const measure = () => {
      const box = track.getBoundingClientRect()
      const dots = Array.from(track.querySelectorAll<HTMLElement>('.tp-jump__dot'))
      if (dots.length < 2 || box.width === 0) return
      const points = dots.map((dot) => {
        const r = dot.getBoundingClientRect()
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top }
      })
      setCurve({ width: track.scrollWidth, height: box.height, ...buildCurve(points) })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    void document.fonts?.ready.then(measure)
    return () => observer.disconnect()
  }, [nodes, items])

  return (
    <nav className={cn('tp-jump', nodes && 'tp-jump--nodes')} aria-label={label}>
      <div className="ma-container">
        <div className="tp-jump__row" ref={rowRef}>
          <div className="tp-jump__track" ref={trackRef}>
            {nodes && curve ? (
              <svg
                className="tp-jump__curve"
                width={curve.width}
                height={curve.height}
                viewBox={`0 0 ${curve.width} ${curve.height}`}
                aria-hidden="true"
              >
                {/* The whole route, dashed and slowly flowing. */}
                <path className="tp-jump__line" d={curve.full} />
                {/* Coral up to the section in view; each gap draws itself as the reader passes it. */}
                {curve.segments.map((segment, index) => (
                  <path
                    key={segment}
                    className={cn('tp-jump__line-done', index < activeIndex && 'is-done')}
                    d={segment}
                    pathLength={1}
                  />
                ))}
                {/* A light travelling the route, start to end, again and again. */}
                {reduce ? null : (
                  <circle className="tp-jump__spark" r="4">
                    <animateMotion dur="7s" repeatCount="indefinite" path={curve.full} />
                  </circle>
                )}
              </svg>
            ) : null}

            {items.map(({ id, label: text, Icon }, index) => (
              <a
                key={id}
                href={`#${id}`}
                data-jump={id}
                className={cn(
                  nodes ? 'tp-jump__node' : 'tp-jump__chip',
                  active === id && 'is-active',
                  nodes && index < activeIndex && 'is-done',
                )}
                aria-current={active === id ? 'location' : undefined}
              >
                {nodes ? (
                  <>
                    <span className="tp-jump__dot">{Icon ? <Icon aria-hidden="true" /> : null}</span>
                    <span className="tp-jump__label">{text}</span>
                  </>
                ) : (
                  <>
                    {Icon ? <Icon aria-hidden="true" /> : null}
                    {text}
                  </>
                )}
              </a>
            ))}
          </div>
        </div>
      </div>
    </nav>
  )
}
