/**
 * Bring an element below the sticky header into view.
 *
 * Far targets get a two-stage jump: land one screen above so the lazy sections
 * above the target load, then — once their layout settles — jump to the exact
 * position. Scripted smooth scrolling through those sections gets cut short by
 * their late shifts, so both jumps are instant.
 */
export function scrollToElement(element: HTMLElement): void {
  const root = document.documentElement
  const header = Number.parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 72
  const offset = header + 18
  const target = () => element.getBoundingClientRect().top + window.scrollY - offset
  const distance = Math.abs(target() - window.scrollY)

  if (distance < 1200) {
    window.scrollTo({ top: target(), behavior: 'instant' as ScrollBehavior })
    return
  }

  window.scrollTo({ top: Math.max(0, target() - 1100), behavior: 'instant' as ScrollBehavior })
  window.setTimeout(() => {
    window.scrollTo({ top: target(), behavior: 'instant' as ScrollBehavior })
  }, 900)
}
