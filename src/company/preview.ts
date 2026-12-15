import { useEffect, useMemo, useState } from 'react'
import { isSitePreview, previewOriginAllowed } from '../lib/preview'
import type { Brand, CompanyPage, NeedsCopy, Rep } from './api'
import type { FormDoc } from './needs/logic'

/**
 * Company-page preview inside the dashboard's page editor (framed + `?ma_preview=1`, allowed
 * origins only, like the site preview in lib/preview.ts). The editor posts its unsaved draft:
 *
 *   {type: "ma-company-page-preview", draft: {company?, brand?, rep?, copy?, form?, step?}}
 *
 * and the page merges it over what it loaded. Nothing is saved, no view is counted, and the
 * needs wizard neither autosaves nor submits.
 */
export const COMPANY_PREVIEW_MESSAGE = 'ma-company-page-preview'
export const COMPANY_PREVIEW_READY = 'ma-company-page-preview-ready'

export type PreviewDraft = {
  company?: string
  brand?: Partial<Brand> | null
  rep?: Partial<Rep>
  copy?: Partial<NeedsCopy>
  form?: FormDoc
  /** Jump the needs wizard to a step id ("intro", "review", "done" or a form step). */
  step?: string
}

export function usePreview(page: CompanyPage | null): { page: CompanyPage | null; preview: boolean; step: string | null } {
  const [draft, setDraft] = useState<PreviewDraft | null>(null)

  useEffect(() => {
    if (!isSitePreview) return
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent || !previewOriginAllowed(event.origin)) return
      const data = event.data as { type?: string; draft?: PreviewDraft } | null
      if (data?.type === COMPANY_PREVIEW_MESSAGE && data.draft && typeof data.draft === 'object') setDraft(data.draft)
    }
    window.addEventListener('message', onMessage)
    window.parent.postMessage({ type: COMPANY_PREVIEW_READY }, '*')
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const merged = useMemo(() => {
    if (!page || !draft) return page
    const next: CompanyPage = { ...page }
    if (draft.company) next.company = draft.company
    if (draft.brand !== undefined) next.brand = draft.brand ? ({ ...(page.brand ?? {}), ...draft.brand } as Brand) : null
    if (draft.rep) next.rep = { ...(page.rep ?? { name: '' }), ...draft.rep } as Rep
    if (page.needs && (draft.copy || draft.form)) {
      next.needs = {
        ...page.needs,
        copy: { ...page.needs.copy, ...(draft.copy ?? {}) },
        form: draft.form ? { ...draft.form, steps: draft.form.steps.filter((step) => !step.hidden) } : page.needs.form,
      }
    }
    return next
  }, [page, draft])

  return { page: merged, preview: isSitePreview, step: draft?.step ?? null }
}
