import { Check, ChevronDown } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cx'

type FormSectionProps = {
  id: string
  step: string
  title: string
  hint: string
  icon: LucideIcon
  open: boolean
  onToggle: () => void
  complete: boolean
  filled: number
  total: number
  children: ReactNode
}

/**
 * A collapsible step inside a booking card. The header is a real button with
 * `aria-expanded`; the panel is inert and aria-hidden while closed. The panel
 * is clipped only during the height animation, then lets the country combobox
 * overflow the card instead of being cut off at the panel edge.
 */
export function FormSection({
  id,
  step,
  title,
  hint,
  icon: Icon,
  open,
  onToggle,
  complete,
  filled,
  total,
  children,
}: FormSectionProps) {
  const [settled, setSettled] = useState(open)

  useEffect(() => {
    if (!open) {
      setSettled(false)
      return
    }
    // Matches the 0.6s height transition in landings.css; until then the panel clips its content.
    const timer = window.setTimeout(() => setSettled(true), 620)
    return () => window.clearTimeout(timer)
  }, [open])

  return (
    <section className={cn('form-section', open && 'is-open', settled && 'is-settled', complete && 'is-complete')}>
      <button
        id={`${id}-head`}
        className="form-section__head"
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={onToggle}
      >
        <span className="form-section__step" aria-hidden="true">
          {step}
        </span>
        <span className="form-section__text">
          <span className="form-section__title">
            <Icon aria-hidden="true" />
            {title}
          </span>
          <span className="form-section__hint">{hint}</span>
        </span>
        <span className="form-section__meta">
          {complete ? (
            <>
              <Check aria-hidden="true" />
              مكتمل
            </>
          ) : filled > 0 ? (
            `${filled}/${total}`
          ) : null}
        </span>
        <ChevronDown className="form-section__chevron" aria-hidden="true" />
      </button>

      <div
        id={`${id}-panel`}
        className="form-section__panel"
        role="region"
        aria-labelledby={`${id}-head`}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="form-section__panel-inner">{children}</div>
      </div>
    </section>
  )
}
