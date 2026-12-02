import { Check, MessageCircle, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { site } from '../content/ar'

type BookingSuccessDialogProps = {
  open: boolean
  /** First name, used in the thank-you line. */
  name: string
  onClose: () => void
  onBookAnother: () => void
}

/**
 * Accessible thank-you dialog shown after `/api/leads` accepts a booking.
 * Rendered in a portal so the hero's transforms and overflow cannot clip it.
 */
export function BookingSuccessDialog({ open, name, onClose, onBookAnother }: BookingSuccessDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 0)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return

      const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (!nodes || nodes.length === 0) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      window.clearTimeout(focusTimer)
      previous?.focus?.()
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div
      className="dialog-overlay booking-success"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="booking-success__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-success-title"
        aria-describedby="booking-success-text"
        ref={dialogRef}
      >
        <button
          className="booking-success__close"
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          ref={closeRef}
        >
          <X aria-hidden="true" />
        </button>

        <span className="booking-success__mark" aria-hidden="true">
          <Check />
        </span>
        <p className="booking-success__eyebrow">تم استلام طلبك</p>
        <h2 id="booking-success-title">{name ? `شكراً ${name}!` : 'شكراً لك!'}</h2>
        <p id="booking-success-text">
          سيتواصل معك مستشار متخصص خلال 24 ساعة عمل لتحديد موعد الجلسة الاستشارية.
        </p>

        <div className="booking-success__actions">
          <a
            className="ma-btn ma-btn--primary ma-btn--block"
            href={site.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle aria-hidden="true" />
            راسلنا على واتساب
          </a>
          <button className="ma-btn ma-btn--secondary ma-btn--block" type="button" onClick={onClose}>
            تم
          </button>
        </div>

        <button className="booking-success__again" type="button" onClick={onBookAnother}>
          احجز موعداً لفريق آخر
        </button>
      </div>
    </div>,
    document.body,
  )
}
