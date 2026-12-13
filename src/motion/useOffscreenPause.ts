import { useEffect } from 'react'
import type { RefObject } from 'react'

/**
 * Marks each direct child of `root` with `data-offscreen` while it is out of
 * view, so src/styles/perf.css can pause every CSS loop inside it (spinners,
 * pulses, flowing wires, gradient rings…). The page runs dozens of infinite
 * animations; without this, phones keep running them all while the visitor
 * reads one section. A margin starts them again just before they scroll in.
 */
export function useOffscreenPause(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current
    if (!root || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const node = entry.target as HTMLElement
          if (entry.isIntersecting) node.removeAttribute('data-offscreen')
          else node.setAttribute('data-offscreen', '')
        }
      },
      { rootMargin: '25% 0px' },
    )

    const observeChildren = () => {
      observer.disconnect()
      for (const child of Array.from(root.children)) observer.observe(child)
    }
    observeChildren()

    // Sections arrive (lazy chunks) and can be reordered by the site config.
    const mutations = new MutationObserver(observeChildren)
    mutations.observe(root, { childList: true })

    return () => {
      mutations.disconnect()
      observer.disconnect()
      for (const child of Array.from(root.children)) child.removeAttribute('data-offscreen')
    }
  }, [rootRef])
}
