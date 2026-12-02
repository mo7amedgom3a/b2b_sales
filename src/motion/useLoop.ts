import { useEffect, useState } from 'react'

/**
 * A run counter for looping demos: -1 until first unpaused, then +1 every `ms`
 * while not paused. Key a demo by it to replay it from the start.
 */
export function useLoop(paused: boolean, ms: number) {
  const [run, setRun] = useState(-1)
  useEffect(() => {
    if (paused) return
    const timer = window.setTimeout(() => setRun((value) => value + 1), run < 0 ? 0 : ms)
    return () => window.clearTimeout(timer)
  }, [paused, run, ms])
  return run
}
