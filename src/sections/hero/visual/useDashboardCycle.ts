import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/** How long each dashboard screen stays up (overview, users, paths). */
export const SCREEN_MS = [9000, 6500, 6500] as const
/** Live numbers tick this often. */
export const TICK_MS = 2000
/** Skeleton shimmer before the overview cards first appear. */
export const LOADING_MS = 650

/**
 * One clock for the laptop and the phone: which screen is up, a data tick for
 * the "live" numbers, and the first-load skeleton. Pauses off-screen.
 */
export function useDashboardCycle(paused: boolean, reduce: boolean) {
  const [screen, setScreen] = useState(0)
  const [tick, setTick] = useState(0)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (reduce) return
    const timer = window.setTimeout(() => setLoaded(true), LOADING_MS)
    return () => window.clearTimeout(timer)
  }, [reduce])

  useEffect(() => {
    if (paused || reduce) return
    const timer = window.setTimeout(
      () => setScreen((current) => (current + 1) % SCREEN_MS.length),
      SCREEN_MS[screen] ?? SCREEN_MS[0],
    )
    return () => window.clearTimeout(timer)
  }, [screen, paused, reduce])

  useEffect(() => {
    if (paused || reduce) return
    const id = window.setInterval(() => setTick((current) => current + 1), TICK_MS)
    return () => window.clearInterval(id)
  }, [paused, reduce])

  return { screen, tick, loading: !reduce && !loaded }
}

/** Smooth sine wobble around a base value, so ticks look like live data. */
export function wobble(base: number, tick: number, seed: number, amplitude: number) {
  return Math.round(base + Math.sin(tick * 0.9 + seed * 1.7) * amplitude)
}

/**
 * Tweens a number to its new value (ease-out cubic), like a live counter, and
 * writes it into `ref`'s element directly. The old version set React state on
 * every animation frame, re-rendering each KPI ~60 times a second while the
 * dashboard ticked: a steady main-thread cost on phones.
 */
export function useTweenText<T extends HTMLElement>(value: number, { duration = 1100, reduce = false, suffix = '' } = {}) {
  const ref = useRef<T>(null)
  const shown = useRef(value)

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const write = (current: number) => {
      node.textContent = `${Math.round(current).toLocaleString('en-US')}${suffix}`
    }
    const origin = shown.current
    if (reduce || origin === value) {
      shown.current = value
      write(value)
      return
    }
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - (1 - t) ** 3
      shown.current = origin + (value - origin) * eased
      write(shown.current)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value, duration, reduce, suffix])

  return ref
}
