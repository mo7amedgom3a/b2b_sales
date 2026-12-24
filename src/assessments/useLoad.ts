import { useCallback, useEffect, useState } from 'react'
import { AssessmentError } from './api'

type State<T> = { status: 'loading' } | { status: 'ready'; data: T } | { status: 'missing' } | { status: 'failed' }

/** Loads once (and on retry). `load` must be stable. */
export function useLoad<T>(load: () => Promise<T>): [State<T>, () => void] {
  const [state, setState] = useState<State<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    load().then(
      (data) => active && setState({ status: 'ready', data }),
      (error: unknown) =>
        active && setState({ status: error instanceof AssessmentError && error.code === 'not_found' ? 'missing' : 'failed' }),
    )
    return () => {
      active = false
    }
  }, [load, attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((value) => value + 1)
  }, [])
  return [state, retry]
}

export const LOAD_FAILED = {
  title: 'تعذّر التحميل الآن',
  body: 'تحقّق من اتصالك بالإنترنت ثم أعد المحاولة.',
}

export const NOT_FOUND = {
  title: 'هذا التقييم غير متاح',
  body: 'قد يكون الرابط غير مكتمل، أو أن التقييم لم يعد منشورًا.',
}
