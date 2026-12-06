import { useEffect } from 'react'
import type { RefObject } from 'react'

/** The page's own parts, the reused sections' heads, and their GSAP rise items (no page-wide GSAP here). */
const SELECTOR = '.cb-reveal, .ma-sechead, [data-fx="rise"]'

/**
 * Classbase's main motion, with no animation library: elements start at opacity 0 and blur(8px)
 * and sharpen over 0.7s as they scroll into view (`.is-in`, see cb.css). Siblings get `--i` so a
 * row cascades. A MutationObserver picks up the lazy sections when they mount.
 */
export function useCbReveal(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const seen = new WeakSet<Element>()

    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue
                entry.target.classList.add('is-in')
                io?.unobserve(entry.target)
              }
            },
            { rootMargin: '0px 0px -8% 0px', threshold: 0.1 },
          )
        : null

    const scan = () => {
      for (const el of root.querySelectorAll<HTMLElement>(SELECTOR)) {
        if (seen.has(el)) continue
        seen.add(el)
        const siblings = Array.from(el.parentElement?.children ?? []).filter((node) => node.matches(SELECTOR))
        el.style.setProperty('--i', String(Math.min(8, Math.max(0, siblings.indexOf(el)))))
        el.classList.add('cb-rv')
        if (io) io.observe(el)
        else el.classList.add('is-in')
      }
    }

    scan()
    // Batch to one scan per frame: the hero screen re-renders often.
    let queued = 0
    const mo = new MutationObserver(() => {
      if (!queued) queued = requestAnimationFrame(() => ((queued = 0), scan()))
    })
    mo.observe(root, { childList: true, subtree: true })
    return () => {
      cancelAnimationFrame(queued)
      mo.disconnect()
      io?.disconnect()
    }
  }, [rootRef])
}
