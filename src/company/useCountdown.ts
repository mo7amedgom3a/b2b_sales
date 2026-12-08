import { useEffect, useState } from 'react'

/** Live countdown to `until`; calls back with `expired` so the page can switch state. */
export function useCountdown(until: string | null): { days: number; hours: number; minutes: number; seconds: number; expired: boolean } | null {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!until) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [until])
  if (!until) return null
  const end = new Date(until).getTime()
  if (Number.isNaN(end)) return null
  const left = Math.max(0, end - now)
  return {
    days: Math.floor(left / 86_400_000),
    hours: Math.floor((left % 86_400_000) / 3_600_000),
    minutes: Math.floor((left % 3_600_000) / 60_000),
    seconds: Math.floor((left % 60_000) / 1000),
    expired: left === 0,
  }
}
