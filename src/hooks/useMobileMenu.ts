import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

/** How long the closing animation runs before the sheet unmounts (ms, matches the CSS). */
const EXIT_MS = 260

/**
 * The phone menu under a sticky header. Opening measures where the header ends,
 * so the sheet is fixed right under it wherever the page is scrolled. The page
 * is locked on `<html>`, not `<body>`: locking the body made it its own scroll
 * box, which switched the sticky header off and threw the page back up, so the
 * menu opened far above the screen. Closing plays the exit animation, then unmounts.
 */
export function useMobileMenu(headerRef: RefObject<HTMLElement | null>) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [top, setTop] = useState(0)
  const exitTimer = useRef<number | undefined>(undefined)

  const close = useCallback(() => {
    setOpen(false)
    window.clearTimeout(exitTimer.current)
    exitTimer.current = window.setTimeout(() => setMounted(false), EXIT_MS)
  }, [])

  const show = useCallback(() => {
    window.clearTimeout(exitTimer.current)
    setTop(Math.max(0, headerRef.current?.getBoundingClientRect().bottom ?? 0))
    setMounted(true)
    setOpen(true)
  }, [headerRef])

  const toggle = useCallback(() => (open ? close() : show()), [open, close, show])

  useEffect(() => {
    if (!open) return
    const html = document.documentElement
    const previous = html.style.overflow
    html.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    // Wider than the menu breakpoint: the inline links are back, so close the sheet.
    const wide = window.matchMedia('(min-width: 1024px)')
    const onWide = () => {
      if (wide.matches) close()
    }
    document.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      html.style.overflow = previous
      document.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [open, close])

  useEffect(() => () => window.clearTimeout(exitTimer.current), [])

  return { open, mounted, top, toggle, close }
}
