import type { Assessment, AssessmentResult } from './api'

/**
 * The dashboard's assessment editor shows this page in a frame (`/assessments?ma_preview=1`,
 * allowed origins only, see lib/preview.ts) and posts its unsaved draft:
 *
 *   {type: "ma-assessment-preview", draft, screen: {seq, name, id?}}
 *
 * `screen` is where the editor is; the page moves there when `seq` changes. Nothing is saved or
 * sent. A result here is a sample: real scores are only ever made on the server.
 */
export const ASSESSMENT_PREVIEW_MESSAGE = 'ma-assessment-preview'
export const ASSESSMENT_PREVIEW_READY = 'ma-assessment-preview-ready'

type Labelled = { id: string; label: string }
export type Draft = Pick<Assessment, 'title' | 'summary' | 'minutes' | 'intro' | 'contact' | 'axes'> & {
  questions: { id: string; axis: string | null; label: string; options: Labelled[] }[]
  levels: (Omit<AssessmentResult['level'], 'solution_url'> & { min: number; max: number; solution_url?: string })[]
  cta: AssessmentResult['cta']
}
export type Screen = { seq: number; name: 'intro' | 'question' | 'contact' | 'result'; id?: string }

/** Something to see where a text is still empty. */
const shown = <T extends Labelled>(item: T): T => (item.label.trim() ? item : { ...item, label: '…' })

export function toPublic(draft: Draft): Assessment {
  return {
    slug: 'preview',
    version_id: 'preview',
    title: draft.title || '…',
    summary: draft.summary,
    minutes: draft.minutes,
    intro: { ...draft.intro, title: draft.intro.title || '…', benefits: draft.intro.benefits.filter((item) => item.trim()) },
    contact: draft.contact,
    axes: draft.axes,
    questions: draft.questions.map((question) => ({
      ...shown(question),
      axis_label: draft.axes.find((axis) => axis.id === question.axis)?.label || null,
      options: question.options.map(shown),
    })),
  }
}

const SPREAD = [-18, 12, 0, 20, -9, 6]
const BAND_LABEL = { strong: 'قوي', medium: 'متوسط', weak: 'يحتاج تدخل' } as const

/** What someone in the middle of this level could see. */
export function sampleResult(draft: Draft, levelId?: string): AssessmentResult | null {
  const level = draft.levels.find((item) => item.id === levelId) ?? draft.levels[0]
  if (!level) return null
  const score = Math.round((level.min + level.max) / 2) || 0
  const axes = draft.axes.map(shown).map((axis, i) => {
    const percent = Math.min(100, Math.max(0, score + SPREAD[i % SPREAD.length]))
    const band = percent >= 67 ? ('strong' as const) : percent >= 34 ? ('medium' as const) : ('weak' as const)
    return { ...axis, percent, band, band_label: BAND_LABEL[band] }
  })
  const weakest = [...axes].sort((a, b) => a.percent - b.percent).filter((axis) => axis.percent < 100)
  return {
    title: draft.title || '…',
    score,
    level: { ...level, title: level.title || '…', steps: level.steps.filter((item) => item.trim()), solution_url: level.solution_url ?? '' },
    axes,
    priorities: weakest.slice(0, 2).map((axis) => axis.id),
    cta: { ...draft.cta, whatsapp_number: draft.cta.whatsapp_number ?? '' },
  }
}
