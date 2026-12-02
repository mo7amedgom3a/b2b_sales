import type { LucideIcon } from 'lucide-react'
import { GlassText } from '../motion/GlassText'

type SecHeadProps = {
  /**
   * Running section number. No longer shown: the «الأعمال / 0N» run line above the
   * title was removed on the client's request (2026-12-02). Kept so callers and the
   * section config do not need to change if it comes back.
   */
  index?: string
  title: string
  /** Optional second line of the title, set in the accent colour. */
  mark?: string
  lead?: string
  center?: boolean
  /** Section icon; it lived in the removed run line, so it is currently unused too. */
  icon?: LucideIcon
}

export function SecHead({ title, mark, lead, center }: SecHeadProps) {
  return (
    <header className={center ? 'ma-sechead section-head section-head--center' : 'ma-sechead section-head'}>
      <h2 className="ma-sechead__title">
        <GlassText>{title}</GlassText>
        {mark ? <span className="ma-sechead__mark">{mark}</span> : null}
      </h2>
      {lead ? <p className="ma-sechead__lead">{lead}</p> : null}
    </header>
  )
}
