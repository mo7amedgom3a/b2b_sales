import { useEffect } from 'react'
import type { RefObject } from 'react'

/**
 * Quiet scroll entry (`.em-reveal` → `.is-visible`): a 12px fade-up as each element enters the
 * viewport. Siblings get `--index` so a row or grid cascades 80ms apart (see liquid.css).
 */
export function useReveal(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const items = Array.from(root.querySelectorAll<HTMLElement>('.em-reveal'))
    for (const item of items) {
      const siblings = Array.from(item.parentElement?.children ?? []).filter((el) => el.classList.contains('em-reveal'))
      item.style.setProperty('--index', String(Math.max(0, siblings.indexOf(item))))
    }
    if (!('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [rootRef])
}
