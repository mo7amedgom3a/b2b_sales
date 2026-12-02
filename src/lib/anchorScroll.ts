import { scrollToElement } from './scroll'

/**
 * Same-page «#section» links («احجز جلسة استشارية», nav links, the section bar).
 *
 * The browser's CSS smooth scroll gets cancelled part-way on these pages (scroll
 * effects refresh their triggers while it runs), so a «#booking» click used to stop
 * thousands of pixels short of the form. One delegated listener sends every such
 * click through `scrollToElement`: one jump, then it follows late layout shifts.
 * Modified clicks, other pages' links and the skip link keep the browser default.
 */
export function installAnchorScroll(): void {
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    const link = (event.target as Element | null)?.closest?.('a[href^="#"]')
    if (!(link instanceof HTMLAnchorElement) || link.classList.contains('skip-link')) return

    const id = decodeURIComponent(link.hash.slice(1))
    const target = id ? document.getElementById(id) : null
    if (!target) return

    event.preventDefault()
    scrollToElement(target)
    if (window.location.hash !== link.hash) window.history.pushState(null, '', link.hash)
  })
}
