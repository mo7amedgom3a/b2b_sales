/**
 * Bring an element below the sticky header into view in one jump.
 *
 * The page jumps straight to the target: no intermediate stop (an earlier two-stage
 * jump landed a screen above first, which flashed the FAQ before the booking form).
 * Sections above the target can still shift while their images and scroll effects
 * settle, so for a short while every frame re-aligns the target if it moved. Any
 * scroll input from the visitor ends that immediately.
 */
export function scrollToElement(element: HTMLElement, settleMs = 1600): void {
  const root = document.documentElement
  const header = Number.parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 72
  // A section can ask for more room (topic pages: header + sticky section bar) via scroll-margin-top.
  const margin = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0
  const offset = Math.max(header + 18, margin)
  const target = () => Math.max(0, element.getBoundingClientRect().top + window.scrollY - offset)

  window.scrollTo({ top: target(), behavior: 'instant' as ScrollBehavior })

  const deadline = performance.now() + settleMs
  let frame = 0
  const stop = () => {
    window.cancelAnimationFrame(frame)
    window.removeEventListener('wheel', stop)
    window.removeEventListener('touchstart', stop)
    window.removeEventListener('keydown', stop)
  }
  const follow = () => {
    const top = target()
    if (Math.abs(top - window.scrollY) > 2) window.scrollTo({ top, behavior: 'instant' as ScrollBehavior })
    if (performance.now() < deadline) frame = window.requestAnimationFrame(follow)
    else stop()
  }
  window.addEventListener('wheel', stop, { passive: true })
  window.addEventListener('touchstart', stop, { passive: true })
  window.addEventListener('keydown', stop)
  frame = window.requestAnimationFrame(follow)
}
