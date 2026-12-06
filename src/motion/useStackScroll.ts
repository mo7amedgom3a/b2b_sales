import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { loadGsap } from './gsap'

/** Where the pile is on: wide and tall enough for a whole card to stay in view while it is stuck. */
export const STACK_MEDIA = '(min-width: 768px) and (min-height: 600px)'

/**
 * Stacked-scroll cards. Each direct child of the ref is a sticky item, each a little lower
 * than the previous one so the pile shows every card's top edge. A card taller than the
 * room under the header sticks higher (its top may go under the header) so its foot is
 * in view before the next card slides over it. As the
 * cards after it slide over, an item's card (its first child) shrinks a step per card and
 * dims through `--stack-dim` (GSAP scrub), so the newest card always reads as the front one.
 *
 * Phones, short screens, reduced motion or a failed import keep a plain list.
 */
export function useStackScroll<T extends HTMLElement>({ shrink = 0.05 }: { shrink?: number } = {}) {
  const ref = useRef<T>(null)
  const reduce = usePrefersReducedMotion()

  useEffect(() => {
    const node = ref.current
    if (!node || reduce) return

    let cancelled = false
    let cleanup = () => {}

    void loadGsap()
      .then(({ gsap, ScrollTrigger }) => {
        if (cancelled) return
        const mm = gsap.matchMedia()

        mm.add(STACK_MEDIA, () => {
          const items = Array.from(node.children).filter((child): child is HTMLElement => child instanceof HTMLElement)
          const last = items[items.length - 1]
          if (items.length < 2 || !last) return

          // Sticky top per item: the pile offset, or higher when the card would not fit.
          const place = () => {
            const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 72
            let changed = false
            items.forEach((item, index) => {
              const wanted = header + 16 + index * 18
              const fit = window.innerHeight - item.offsetHeight - 16
              const top = `${Math.round(Math.min(wanted, fit))}px`
              if (item.style.top !== top) {
                item.style.top = top
                changed = true
              }
            })
            return changed
          }
          place()
          let frame = 0
          const observer = new ResizeObserver(() => {
            window.cancelAnimationFrame(frame)
            // The demos grow and shrink as they play: refresh only when a sticky top moved.
            frame = window.requestAnimationFrame(() => {
              if (place()) ScrollTrigger.refresh()
            })
          })
          items.forEach((item) => observer.observe(item))

          items.slice(0, -1).forEach((item, index) => {
            const card = (item.firstElementChild ?? item) as HTMLElement
            const behind = items.length - 1 - index
            gsap.fromTo(
              card,
              { scale: 1, '--stack-dim': 0 },
              {
                scale: 1 - shrink * behind,
                '--stack-dim': Math.min(1, 0.45 * behind),
                ease: 'none',
                transformOrigin: 'center top',
                scrollTrigger: {
                  trigger: items[index + 1],
                  start: 'top bottom',
                  endTrigger: last,
                  // The last card has landed on its own sticky top.
                  end: () => `top ${parseFloat(getComputedStyle(last).top) || 0}px`,
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              },
            )
          })

          const raf = window.requestAnimationFrame(() => ScrollTrigger.refresh())
          return () => {
            window.cancelAnimationFrame(raf)
            window.cancelAnimationFrame(frame)
            observer.disconnect()
            items.forEach((item) => item.style.removeProperty('top'))
          }
        })

        cleanup = () => mm.revert()
      })
      .catch(() => {
        // The plain list stays; the pile is progressive enhancement.
      })

    return () => {
      cancelled = true
      cleanup()
    }
  }, [reduce, shrink])

  return ref
}
