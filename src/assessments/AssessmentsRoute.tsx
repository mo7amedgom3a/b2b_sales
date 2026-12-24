import { isSitePreview } from '../lib/preview'
import { AssessmentList } from './AssessmentList'
import { AssessmentPage } from './AssessmentPage'
import { MessagePage } from './parts'
import { PreviewScreens } from './PreviewScreens'
import { ResultPage } from './ResultPage'
import { NOT_FOUND } from './useLoad'
import './assessments.css'

/** /assessments · /assessments/{slug} · /assessments/{slug}/r/{token} · in the dashboard's editor: the draft */
export default function AssessmentsRoute({ path }: { path: string }) {
  if (isSitePreview) return <PreviewScreens />
  const parts = path.split('/').filter(Boolean).slice(1)
  if (parts.length === 0) return <AssessmentList />
  if (parts.length === 1) return <AssessmentPage slug={parts[0]} />
  if (parts.length === 3 && parts[1] === 'r') return <ResultPage slug={parts[0]} token={parts[2]} />
  return <MessagePage {...NOT_FOUND} />
}
