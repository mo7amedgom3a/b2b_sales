import { useRef } from 'react'
import type { CSSProperties } from 'react'
import { navLinks, site } from '../content/ar'
import { useActiveSection } from '../hooks/useActiveSection'
import { useMobileMenu } from '../hooks/useMobileMenu'
import { useTheme } from '../hooks/useTheme'
import { NavSheet } from '../ui/NavSheet'
import { AnimateIcon, AnimatedMoon, AnimatedSun } from '../ui/animated-icons'

const SECTION_IDS = ['paths', 'ai', 'stories', 'pricing', 'faq'] as const

/** A 68px header on the off-white, a hairline under it: brand, links, the theme toggle, one ink pill. */
export function CbNav() {
  const headerRef = useRef<HTMLElement>(null)
  const { open, mounted, top, toggle, close } = useMobileMenu(headerRef)
  const active = useActiveSection(SECTION_IDS)
  const { theme, toggle: toggleTheme } = useTheme({ storageKey: 'cb-theme', fallback: 'light' })

  return (
    <header className="cb-header" ref={headerRef}>
      <div className="cb-container cb-nav">
        <a className="cb-nav__brand" href="#top" aria-label={site.name}>
          <img src="/liquid/emastery-mark.svg" alt="" width="38" height="16" />
          <span>{site.shortName}</span>
        </a>

        <nav aria-label="التنقل الرئيسي">
          <ul className="cb-nav__links">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  className="cb-nav__link"
                  href={link.href}
                  aria-current={active === link.href.slice(1) ? 'page' : undefined}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="cb-nav__actions">
          <button
            className="cb-nav__icon"
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
          >
            <AnimateIcon animateOnHover>{theme === 'dark' ? <AnimatedSun size={18} /> : <AnimatedMoon size={18} />}</AnimateIcon>
          </button>
          <a className="cb-btn cb-btn--primary cb-btn--sm" href="#booking">
            احجز جلسة
          </a>
          <button
            className="cb-nav__icon cb-nav__menu"
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls="cb-mobile-menu"
            aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
          >
            <span className={open ? 'cb-burger is-open' : 'cb-burger'} aria-hidden="true" />
          </button>
        </div>
      </div>

      {mounted ? (
        <NavSheet id="cb-mobile-menu" open={open} top={top} onClose={close}>
          <ul className="nav__mobile-list">
            {navLinks.map((link, index) => (
              <li key={link.href} style={{ '--i': index } as CSSProperties}>
                <a href={link.href} onClick={close}>
                  <span>{link.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="nav__mobile-actions" style={{ '--i': navLinks.length } as CSSProperties}>
            <a className="cb-btn cb-btn--primary" style={{ width: '100%' }} href="#booking" onClick={close}>
              احجز جلسة استشارية
            </a>
          </div>
        </NavSheet>
      ) : null}
    </header>
  )
}
