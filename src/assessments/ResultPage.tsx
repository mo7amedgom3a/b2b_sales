import { useCallback, useEffect } from 'react'
import { fetchResult } from './api'
import { AssessmentShell, Loading, Message } from './parts'
import { Result } from './Result'
import { LOAD_FAILED, useLoad } from './useLoad'

const MISSING = { title: 'لم نجد هذه النتيجة', body: 'تأكّد من نسخ الرابط كاملًا، أو أجرِ التقييم من جديد.' }

/** The private link from the result email: whoever holds it sees the result, without contact details. */
export function ResultPage({ slug, token }: { slug: string; token: string }) {
  const load = useCallback(() => fetchResult(token), [token])
  const [state, retry] = useLoad(load)

  useEffect(() => {
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    robots?.setAttribute('content', 'noindex,nofollow')
  }, [])

  return (
    <AssessmentShell title={state.status === 'ready' ? state.data.result.title : 'نتيجة التقييم'} description="نتيجة تقييم خاصة.">
      {state.status === 'loading' ? <Loading /> : null}
      {state.status === 'ready' ? <Result result={state.data.result} slug={state.data.slug || slug} token={token} /> : null}
      {state.status === 'missing' ? <Message {...MISSING} /> : null}
      {state.status === 'failed' ? <Message {...LOAD_FAILED} onRetry={retry} /> : null}
    </AssessmentShell>
  )
}
