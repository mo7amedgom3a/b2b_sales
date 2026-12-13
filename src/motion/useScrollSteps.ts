import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, RefObject } from 'react'
import { useReducedMotion } from 'motion/react'

/** Scroll distance per tab, as a share of the viewport height. */
const STEP_VH = 0.6
/** Scroll-driven tabs only where the pinned block fits: desktop-sized screens. */
const QUERY = '(min-width: 1024px) and (min-height: 680px)'
/** The block never shrinks below this to fit a short screen. */
const MIN_SCALE = 0.6

type Options = {
  count: number
  /** Called with the tab the scroll position has reached (only when it changes). */
  onStep: (index: number) => void
  /** Reuse a ref the block already has (e.g. its in-view ref) as the pinned element. */
  pinRef?: RefObject<HTMLElement | null>
  /**
   * False keeps the plain tabs (timer + tap) on every screen, as on phones.
   * The home How and Compare blocks pass false (2026-12-13: no scroll-pinned tabs).
   */
  scrollDriven?: boolean
}

/**
 * Scroll-driven tabs: the block pins (sticky, centred under the header) inside a
 * taller track, and every STEP_VH of scrolling moves to the next tab; after the
 * last one the page scrolls on. The share of the current tab already scrolled
 * through is written to `--step-progress` on the pin (no re-render per frame),
 * so timer bars can follow the scroll. A block taller than the room under the
 * header is scaled down to fit. Off on phones, short screens and reduced motion.
 *
 * Render: <div ref={trackRef} style={trackStyle}><div ref={pinRef} style={pinStyle}>…</div></div>
 */
export function useScrollSteps<T extends HTMLElement = HTMLDivElement>({ count, onStep, pinRef: sharedPin, scrollDriven = true }: Options) {
  const reduce = useReducedMotion()
  const trackRef = useRef<HTMLDivElement>(null)
  const ownPin = useRef<T>(null)
  const pinRef = (sharedPin ?? ownPin) as RefObject<T | null>
  const [wide, setWide] = useState(false)
  const [box, setBox] = useState({ pinH: 0, vh: 0, header: 72 })
  const lastIndex = useRef(-1)
  /** A click's smooth scroll is on its way to this tab: the tabs it passes are not selected. */
  const lockRef = useRef<number | null>(null)
  const onStepRef = useRef(onStep)
  useEffect(() => {
    onStepRef.current = onStep
  }, [onStep])

  useEffect(() => {
    const mq = window.matchMedia(QUERY)
    const update = () => setWide(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  // Pin height and viewport size decide whether the block fits and how tall the track is.
  useLayoutEffect(() => {
    const pin = pinRef.current
    if (!pin) return
    const measure = () => {
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 72
      // The tallest tab seen so far: the pin keeps one position and the track one length,
      // so switching to a taller tab never makes the block jump.
      setBox((prev) => {
        const vh = window.innerHeight
        const pinH = prev.vh === vh ? Math.max(prev.pinH, pin.offsetHeight) : pin.offsetHeight
        const next = { pinH, vh, header }
        return prev.pinH === next.pinH && prev.vh === next.vh && prev.header === next.header ? prev : next
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(pin)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [pinRef])

  // Only the screen decides (never the content), so the layout cannot flip mid-scroll.
  const enabled = scrollDriven && wide && !reduce && box.pinH > 0 && count > 1
  const stepPx = Math.round(box.vh * STEP_VH)
  const distance = stepPx * count
  // A tab taller than the room under the header scales the whole block down to fit.
  const room = box.vh - box.header - 24
  const scale = box.pinH > room ? Math.max(MIN_SCALE, room / box.pinH) : 1
  // Centre the (scaled) block in the space under the header.
  const top = Math.max(box.header + 12, Math.round(box.header + (box.vh - box.header - box.pinH * scale) / 2))

  useEffect(() => {
    const track = trackRef.current
    const pin = pinRef.current
    if (!enabled || !track || !pin) return
    let frame = 0
    const update = () => {
      frame = 0
      const rect = track.getBoundingClientRect()
      const p = Math.min(Math.max((top - rect.top) / distance, 0), 0.9999)
      const pos = p * count
      const index = Math.floor(pos)
      pin.style.setProperty('--step-progress', String(pos - index))
      if (lockRef.current !== null) {
        if (index !== lockRef.current) return
        lockRef.current = null
        lastIndex.current = index
        onStepRef.current(index)
        return
      }
      if (index !== lastIndex.current) {
        // The first reading only syncs; it never yanks a tab the visitor is not looking at.
        const first = lastIndex.current === -1
        lastIndex.current = index
        if (!first || rect.top < top) onStepRef.current(index)
      }
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    // Any input of the visitor's own ends a click's lock.
    const unlock = () => {
      lockRef.current = null
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', unlock, { passive: true })
    window.addEventListener('touchstart', unlock, { passive: true })
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', unlock)
      window.removeEventListener('touchstart', unlock)
      window.removeEventListener('keydown', unlock)
      if (frame) window.cancelAnimationFrame(frame)
      lastIndex.current = -1
      pin.style.removeProperty('--step-progress')
    }
  }, [enabled, top, distance, count, pinRef])

  /** Scrolls to a tab's stretch (smoothly). False when scroll mode is off: select it directly. */
  const goTo = useCallback(
    (index: number) => {
      const track = trackRef.current
      if (!enabled || !track) return false
      const rect = track.getBoundingClientRect()
      const target = window.scrollY + rect.top - top + ((index + 0.02) / count) * distance
      lockRef.current = index
      window.scrollTo({ top: target, behavior: 'smooth' })
      return true
    },
    [enabled, top, count, distance],
  )

  // A scaled block still takes its full layout height: pull what follows up by the difference.
  const trackStyle: CSSProperties | undefined = enabled
    ? { height: box.pinH + distance, marginBlockEnd: scale < 1 ? -Math.round(box.pinH * (1 - scale)) : undefined }
    : undefined
  const pinStyle: CSSProperties | undefined = enabled
    ? {
        position: 'sticky',
        top,
        ...(scale < 1 ? { transform: `scale(${scale.toFixed(3)})`, transformOrigin: '50% 0' } : null),
        transition: 'transform .45s cubic-bezier(.22, 1, .36, 1), top .45s cubic-bezier(.22, 1, .36, 1)',
      }
    : undefined

  return { trackRef, pinRef, trackStyle, pinStyle, enabled, goTo }
}
