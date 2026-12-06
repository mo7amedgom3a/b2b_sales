import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { ArrowUpLeft } from 'lucide-react'
import { navLinks, site } from '../content/ar'
import { useActiveSection } from '../hooks/useActiveSection'
import { useMobileMenu } from '../hooks/useMobileMenu'
import { useTheme } from '../hooks/useTheme'
import { NavSheet } from '../ui/NavSheet'
import { AnimateIcon, AnimatedMenu, AnimatedMoon, AnimatedSun, AnimatedX } from '../ui/animated-icons'

const SECTION_IDS = ['paths', 'ai', 'stories', 'pricing', 'faq'] as const

/** A floating glass pill (the rebrand key visual): brand, links, the coral-streak «احجز الآن». Frosts more after scrolling. */
export function LiquidNav() {
  const headerRef = useRef<HTMLElement>(null)
  const { open, mounted, top, toggle: toggleMenu, close } = useMobileMenu(headerRef)
  const { theme, toggle } = useTheme()
  const active = useActiveSection(SECTION_IDS)
  const sentinelRef = useRef<HTMLSpanElement>(null)
  const [scrolled, setScrolled] = useState(false)

  // Transparent over the hero; frosted with a hairline once the page moves (no scroll listener).
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting))
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <span className="lq-sentinel" ref={sentinelRef} aria-hidden="true" />
      <header className={scrolled ? 'lq-header is-scrolled' : 'lq-header'} ref={headerRef}>
        <div className="ma-container">
          <nav className="em-nav" aria-label="التنقل الرئيسي">
            <a className="em-nav__brand" href="#top" dir="ltr" aria-label={site.name}>
              <img src="/liquid/emastery-mark.svg" alt="" width="43" height="18" />
              <span>MasteryAcademy</span>
            </a>

            <ul className="em-nav__links">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    className="em-nav__link"
                    href={link.href}
                    aria-current={active === link.href.slice(1) ? 'page' : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="em-nav__actions">
              <button
                className="lq-nav__icon"
                type="button"
                onClick={toggle}
                aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
                title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
              >
                <AnimateIcon animateOnHover>{theme === 'dark' ? <AnimatedSun size={18} /> : <AnimatedMoon size={18} />}</AnimateIcon>
              </button>
              <a className="lq-capsule__btn lq-nav__cta" href="#booking">
                احجز الآن
              </a>
              <button
                className="lq-nav__icon lq-nav__menu"
                type="button"
                onClick={toggleMenu}
                aria-expanded={open}
                aria-controls="lq-mobile-menu"
                aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
              >
                <AnimateIcon animateOnHover>{open ? <AnimatedX size={20} /> : <AnimatedMenu size={20} />}</AnimateIcon>
              </button>
            </div>
          </nav>
        </div>

        {mounted ? (
          <NavSheet id="lq-mobile-menu" open={open} top={top} onClose={close}>
            <ul className="nav__mobile-list">
              {navLinks.map((link, index) => (
                <li key={link.href} style={{ '--i': index } as CSSProperties}>
                  <a href={link.href} onClick={close}>
                    <span>{link.label}</span>
                    <ArrowUpLeft size={16} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="nav__mobile-actions" style={{ '--i': navLinks.length } as CSSProperties}>
              <a className="em-btn em-btn--primary" style={{ width: '100%' }} href="#booking" onClick={close}>
                احجز جلسة استشارية
              </a>
            </div>
          </NavSheet>
        ) : null}
      </header>
    </>
  )
}
