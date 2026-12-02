import { Fragment, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { useInViewAutoplay } from './useInViewAutoplay'

export type ReplayState = { run: number; paused: boolean }

type ReplayProps = {
  /** Play time of one run (ms); the content restarts from its first frame after it. */
  every: number
  threshold?: number
  className?: string
  /**
   * Plain content is remounted each run. A function is not remounted: it gets the run
   * number (and paused flag) and re-keys only the animated part, so data hooks above it stay.
   */
  children: ReactNode | ((state: ReplayState) => ReactNode)
}

/**
 * Keeps a one-shot animation (a chart that grows once, a scene that plays once)
 * going: while on screen it re-runs from the start every `every` ms, and it
 * restarts when it scrolls back into view. Off-screen or in a hidden tab it
 * waits; under reduced motion it plays once and stays still.
 */
export function Replay({ every, threshold = 0.3, className, children }: ReplayProps) {
  const reduce = usePrefersReducedMotion()
  const { ref, paused } = useInViewAutoplay<HTMLDivElement>({ threshold })
  const [run, setRun] = useState(0)

  // Coming back into view starts it again from the beginning.
  const wasPaused = useRef(paused)
  useEffect(() => {
    if (wasPaused.current && !paused) setRun((value) => value + 1)
    wasPaused.current = paused
  }, [paused])

  useEffect(() => {
    if (paused || reduce) return
    const timer = window.setTimeout(() => setRun((value) => value + 1), every)
    return () => window.clearTimeout(timer)
  }, [paused, reduce, every, run])

  return (
    <div ref={ref} className={className}>
      {typeof children === 'function' ? children({ run, paused }) : <Fragment key={run}>{children}</Fragment>}
    </div>
  )
}
