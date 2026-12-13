import { lazy } from 'react'
import type { ComponentType } from 'react'

type SectionProps = { sectionIndex?: string }

export type SectionEntry = {
  key: string
  /** Hidden sections stay in the codebase but are never rendered (or downloaded). */
  visible: boolean
  /** Sections with a SecHead get a running "الأعمال / 0N" number; the rest are skipped. */
  numbered: boolean
  Component: ComponentType<SectionProps>
}

const named = <K extends string>(load: () => Promise<Record<K, ComponentType<SectionProps>>>, name: K) =>
  lazy(() => load().then((mod) => ({ default: mod[name] })))

/**
 * Order and visibility of everything below the hero on `/`.
 * Flip `visible` to bring a section back — nothing is deleted.
 */
export const homeSections: SectionEntry[] = [
  { key: 'proof', visible: true, numbered: false, Component: named(() => import('../sections/proof/Proof'), 'Proof') },
  { key: 'gaps', visible: true, numbered: true, Component: named(() => import('../sections/gaps/Gaps'), 'Gaps') },
  // Hidden: its five prompts repeat the Offer pillars, the hero dashboard and the AI → MCP tab.
  { key: 'demo', visible: false, numbered: false, Component: named(() => import('../sections/demo/Demo'), 'Demo') },
  // Hidden: its pillars now open the How section (HowPillars).
  { key: 'offer', visible: false, numbered: true, Component: named(() => import('../sections/offer/Offer'), 'Offer') },
  { key: 'how', visible: true, numbered: true, Component: named(() => import('../sections/HowWeWork'), 'HowWeWork') },
  { key: 'paths', visible: true, numbered: true, Component: named(() => import('../sections/Paths'), 'Paths') },
  { key: 'ai', visible: true, numbered: true, Component: named(() => import('../sections/AI'), 'AI') },
  // Hidden: "ask and get numbers" is already told by the hero dashboard and AI → MCP.
  { key: 'reports', visible: false, numbered: true, Component: named(() => import('../sections/Reports'), 'Reports') },
  { key: 'story', visible: true, numbered: true, Component: named(() => import('../sections/SuccessStory'), 'SuccessStory') },
  // Hidden: expert count already sits in Proof's stats.
  { key: 'trainers', visible: false, numbered: true, Component: named(() => import('../sections/Trainers'), 'Trainers') },
  // Hidden (client, 2026-12-08): no prices on the home page; /pricing still has them.
  { key: 'pricing', visible: false, numbered: true, Component: named(() => import('../sections/Pricing'), 'Pricing') },
  { key: 'faq', visible: true, numbered: true, Component: named(() => import('../sections/Faq'), 'Faq') },
  // Moved down from the proof band (manager, 2026-12-13).
  {
    key: 'accreditations',
    visible: true,
    numbered: false,
    Component: named(() => import('../sections/proof/AccreditationsBand'), 'AccreditationsBand'),
  },
  { key: 'booking', visible: true, numbered: false, Component: named(() => import('../sections/Booking'), 'Booking') },
]
