import { ArrowLeft } from 'lucide-react'
import { track } from '../lib/tracking'

type SectionCtaProps = {
  /** Where the button sits, for analytics (`cta_click` → `place`). */
  place: string
  label?: string
  className?: string
}

/**
 * A centred «احجز جلسة استشارية» button between sections (manager, 2026-12-13:
 * after the film, after the gaps and after the client stories). A plain link
 * styled as `ma-btn`, so the hero can use it without pulling in the shadcn Button.
 */
export function SectionCta({ place, label = 'احجز جلسة استشارية', className }: SectionCtaProps) {
  return (
    <div className={className ? `section-cta ${className}` : 'section-cta'}>
      <a
        className="ma-btn ma-btn--primary section-cta__btn"
        href="#booking"
        onClick={() => track('cta_click', { place })}
      >
        {label}
        <ArrowLeft aria-hidden="true" />
      </a>
    </div>
  )
}
