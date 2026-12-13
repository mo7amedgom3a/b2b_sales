import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { ArrowUpLeft, Bot, CircleHelp, Package, Route, Trophy } from 'lucide-react'
import { navLinks, site } from '../content/ar'
import { useActiveSection } from '../hooks/useActiveSection'
import { useMobileMenu } from '../hooks/useMobileMenu'
import { useTheme } from '../hooks/useTheme'
import { track } from '../lib/tracking'
import { NavSheet } from '../ui/NavSheet'
import { CloseIcon, MenuIcon, MoonIcon, NavIconHover, SunIcon } from '../ui/nav-icons'

const SECTION_IDS = ['paths', 'ai', 'stories', 'faq'] as const

const linkIcons = {
  '#paths': Route,
  '#ai': Bot,
  '#stories': Trophy,
  '#pricing': Package,
  '#faq': CircleHelp,
} as const

export function Nav() {
  const headerRef = useRef<HTMLElement>(null)
  const { open, mounted, top, toggle: toggleMenu, close } = useMobileMenu(headerRef)
  const progressRef = useRef<HTMLDivElement>(null)
  const { theme, toggle } = useTheme()
  const active = useActiveSection(SECTION_IDS)

  useEffect(() => {
    // Written straight to the bar once per frame: re-rendering the header on
    // every scroll event was a steady cost on phones.
    let frame = 0
    const update = () => {
      frame = 0
      const bar = progressRef.current
      if (!bar) return
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      bar.style.transform = `scaleX(${progress.toFixed(4)})`
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <header className="nav" ref={headerRef}>
      <div className="ma-container nav__inner">
        <a className="nav__brand" href="#top" aria-label={`${site.name} — أكاديمية المبيعات`}>
          <span className="nav__brand-lockup">
            <svg className="ma-logo" width="150" height="17" role="img" aria-label="Mastery Academy">
              <use href="#ma-logo" />
            </svg>
            <span className="nav__brand-sub" aria-hidden="true">أكاديمية المبيعات</span>
          </span>
          <span className="nav__b2b">الأعمال</span>
        </a>

        <nav className="nav__nav" aria-label="التنقل الرئيسي">
          <ul className="ma-nav__links nav__links">
            {navLinks.map((link) => {
              const Icon = linkIcons[link.href as keyof typeof linkIcons] ?? Route
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={active === link.href.slice(1) ? 'page' : undefined}
                    onClick={() => {
                      track('nav_click', { target: link.href.replace(/^#/, '') })
                      close()
                    }}
                  >
                    <Icon aria-hidden="true" />
                    {link.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="ma-nav__actions nav__actions">
          <button
            className="ma-btn ma-btn--bare ma-btn--icon nav__theme"
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
          >
            {theme === 'dark' ? (
              <NavIconHover>
                <SunIcon size={20} />
              </NavIconHover>
            ) : (
              <NavIconHover>
                <MoonIcon size={20} />
              </NavIconHover>
            )}
          </button>
          <span className="nav__sep" aria-hidden="true" />
          <a
            className="ma-btn ma-btn--primary ma-btn--sm nav__cta"
            href="#booking"
            onClick={() => track('nav_click', { target: 'booking' })}
          >
            احجز جلسة استشارية
          </a>
          <button
            className="ma-btn ma-btn--bare ma-btn--icon nav__menu"
            type="button"
            onClick={toggleMenu}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
          >
            {open ? (
              <NavIconHover>
                <CloseIcon size={22} />
              </NavIconHover>
            ) : (
              <NavIconHover>
                <MenuIcon size={22} />
              </NavIconHover>
            )}
          </button>
        </div>
      </div>

      <div style={{ height: 2, overflow: 'hidden' }} aria-hidden="true">
        <div className="nav__progress" ref={progressRef} style={{ transform: 'scaleX(0)' }} />
      </div>

      {mounted ? (
        <NavSheet id="mobile-menu" open={open} top={top} onClose={close}>
          <ul className="nav__mobile-list">
            {navLinks.map((link, index) => {
              const Icon = linkIcons[link.href as keyof typeof linkIcons] ?? Route
              return (
                <li key={link.href} style={{ '--i': index } as CSSProperties}>
                  <a
                    href={link.href}
                    onClick={() => {
                      track('nav_click', { target: link.href.replace(/^#/, '') })
                      close()
                    }}
                  >
                    <Icon aria-hidden="true" />
                    <span>{link.label}</span>
                    <ArrowUpLeft size={16} aria-hidden="true" />
                  </a>
                </li>
              )
            })}
          </ul>
          <div className="nav__mobile-actions" style={{ '--i': navLinks.length } as CSSProperties}>
            <a
              className="ma-btn ma-btn--primary ma-btn--block"
              href="#booking"
              onClick={() => {
                track('nav_click', { target: 'booking' })
                close()
              }}
            >
              احجز جلسة استشارية
            </a>
          </div>
        </NavSheet>
      ) : null}
    </header>
  )
}
