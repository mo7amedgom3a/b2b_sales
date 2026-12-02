import { ArrowUpLeft, Menu, Moon, Sun, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { site } from '../content/ar'
import { useMobileMenu } from '../hooks/useMobileMenu'
import { useTheme } from '../hooks/useTheme'
import { cn } from '../lib/cx'
import { NavSheet } from '../ui/NavSheet'

export type LandingLink = { label: string; href: string }

type LandingNavProps = {
  links: readonly LandingLink[]
  cross: LandingLink
  ctaHref?: string
  ctaLabel?: string
}

/**
 * The marketing nav, same chrome as the main site: logo lockup, inline links,
 * theme toggle, coral CTA, progress rail and the mobile sheet.
 */
export function LandingNav({ links, cross, ctaHref = '#booking', ctaLabel = 'احجز جلسة استشارية' }: LandingNavProps) {
  const headerRef = useRef<HTMLElement>(null)
  const { open, mounted, top, toggle: toggleMenu, close } = useMobileMenu(headerRef)
  const [progress, setProgress] = useState(0)
  const { theme, toggle } = useTheme()

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <header className="nav" ref={headerRef}>
      <div className="ma-container nav__inner">
        <a className="nav__brand" href="/" aria-label={`${site.name} — الصفحة الرئيسية`}>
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
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={close}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ma-nav__actions nav__actions">
          <a className="lp-nav__cross" href={cross.href}>
            {cross.label}
            <ArrowUpLeft size={14} aria-hidden="true" />
          </a>
          <button
            className="ma-btn ma-btn--bare ma-btn--icon nav__theme"
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
          >
            {theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
          </button>
          <span className="nav__sep" aria-hidden="true" />
          <a className="ma-btn ma-btn--primary ma-btn--sm nav__cta" href={ctaHref}>
            {ctaLabel}
          </a>
          <button
            className="ma-btn ma-btn--bare ma-btn--icon nav__menu"
            type="button"
            onClick={toggleMenu}
            aria-expanded={open}
            aria-controls="landing-menu"
            aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div style={{ height: 2, overflow: 'hidden' }} aria-hidden="true">
        <div className="nav__progress" style={{ transform: `scaleX(${progress})` }} />
      </div>

      {mounted ? (
        <NavSheet id="landing-menu" open={open} top={top} onClose={close}>
          <ul className="nav__mobile-list">
            {[...links, cross].map((link, index) => (
              <li key={link.href} style={{ '--i': index } as CSSProperties}>
                <a href={link.href} onClick={close}>
                  <span>{link.label}</span>
                  <ArrowUpLeft size={16} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <div className="nav__mobile-actions" style={{ '--i': links.length + 1 } as CSSProperties}>
            <a className={cn('ma-btn', 'ma-btn--primary', 'ma-btn--block')} href={ctaHref} onClick={close}>
              {ctaLabel}
            </a>
          </div>
        </NavSheet>
      ) : null}
    </header>
  )
}
