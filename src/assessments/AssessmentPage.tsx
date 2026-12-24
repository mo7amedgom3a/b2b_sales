import { useCallback, useEffect, useRef, useState } from 'react'
import { track } from '../lib/tracking'
import { createAutosave, fetchAssessment, fetchResult, submitAssessment } from './api'
import type { Assessment, AssessmentResult } from './api'
import { ContactForm } from './ContactForm'
import { Intro } from './Intro'
import { AssessmentShell, Loading, Message } from './parts'
import { Question } from './Question'
import { Result } from './Result'
import { loadAttempt, newAttempt, rememberResultToken, saveAttempt } from './storage'
import type { Attempt } from './storage'
import { LOAD_FAILED, NOT_FOUND, useLoad } from './useLoad'

/** A question index, or one of the screens around the questions. */
type Step = 'intro' | number | 'contact' | 'result'

export function AssessmentPage({ slug }: { slug: string }) {
  const load = useCallback(() => fetchAssessment(slug), [slug])
  const [state, retry] = useLoad(load)

  if (state.status === 'ready') return <Quiz assessment={state.data} />
  const message = state.status === 'missing' ? NOT_FOUND : LOAD_FAILED
  return (
    <AssessmentShell title={state.status === 'loading' ? 'تقييم' : message.title} description={message.body}>
      {state.status === 'loading' ? (
        <Loading />
      ) : (
        <Message {...message} onRetry={state.status === 'failed' ? retry : undefined} />
      )}
    </AssessmentShell>
  )
}

/** The saved attempt, if it still fits the published questions (a new version starts clean). */
function restore(assessment: Assessment): Attempt {
  const saved = loadAttempt(assessment.slug)
  if (saved && (saved.token || saved.version_id === assessment.version_id)) return saved
  return newAttempt(assessment.version_id)
}

function stepFromHistory(assessment: Assessment, attempt: Attempt): Step {
  const step = (window.history.state as { step?: unknown } | null)?.step
  if (attempt.token) return step === 'result' ? 'result' : 'intro'
  const open = assessment.questions.findIndex((question) => !attempt.answers[question.id])
  if (step === 'contact') return open === -1 ? 'contact' : open
  // Never past the first unanswered question (e.g. storage was cleared).
  if (typeof step === 'number' && assessment.questions[step]) return open === -1 ? step : Math.min(step, open)
  return 'intro'
}

function Quiz({ assessment }: { assessment: Assessment }) {
  const { slug, questions } = assessment
  const [attempt, setAttempt] = useState(() => restore(assessment))
  const [step, setStep] = useState<Step>(() => stepFromHistory(assessment, attempt))
  const [result, setResult] = useState<AssessmentResult | null>(null)
  const [resultFailed, setResultFailed] = useState(false)
  const [autosave] = useState(() => createAutosave(slug))
  const attemptRef = useRef(attempt)
  const moved = useRef(false)

  const store = (next: Attempt) => {
    attemptRef.current = next
    setAttempt(next)
    saveAttempt(slug, next)
  }

  /** Each question is a history entry, so the phone's back button goes one question back. */
  const go = (next: Step, replace = false) => {
    moved.current = true
    window.history[replace ? 'replaceState' : 'pushState']({ step: next }, '')
    setStep(next)
  }

  useEffect(() => {
    const onPop = () => {
      moved.current = true
      setStep(stepFromHistory(assessment, attemptRef.current))
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [assessment])

  // A new screen starts at its top, with the focus on its heading (screen readers, keyboard).
  useEffect(() => {
    if (!moved.current) return
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    document.getElementById('as-title')?.focus({ preventScroll: true })
  }, [step])

  // «اعرض نتيجتي السابقة» or a refresh on the result.
  const token = attempt.token
  useEffect(() => {
    if (step !== 'result' || result || resultFailed || !token) return
    let active = true
    fetchResult(token).then(
      (data) => active && setResult(data.result),
      () => active && setResultFailed(true),
    )
    return () => {
      active = false
    }
  }, [step, result, resultFailed, token])

  const answered = questions.filter((question) => attempt.answers[question.id]).length

  const begin = () => {
    const fresh = attempt.token ? newAttempt(assessment.version_id) : attempt
    if (fresh !== attempt) {
      setResult(null)
      store(fresh)
    }
    if (!Object.keys(fresh.answers).length) track('assessment_start', { assessment: slug })
    const open = questions.findIndex((question) => !fresh.answers[question.id])
    go(open === -1 ? 'contact' : open)
  }

  const answer = (questionId: string, optionId: string) => {
    const next = { ...attemptRef.current, answers: { ...attemptRef.current.answers, [questionId]: optionId } }
    store(next)
    autosave({ respondent: next.respondent, version_id: next.version_id, answers: next.answers })
  }

  const submit = async (contact: Record<string, string>) => {
    const { respondent, version_id, answers } = attemptRef.current
    const reply = await submitAssessment(slug, { respondent, version_id, answers }, contact)
    store({ ...attemptRef.current, token: reply.token })
    rememberResultToken(reply.token)
    setResult(reply.result)
    track('assessment_complete', { assessment: slug, level: reply.result.level.id })
    // Same address on purpose: the private link never reaches the ad pixels' page views.
    go('result', true)
  }

  if (step === 'result' && token) {
    return (
      <AssessmentShell title={assessment.title} description={assessment.summary}>
        {result ? (
          <Result result={result} slug={slug} token={token} />
        ) : resultFailed ? (
          <Message {...LOAD_FAILED} onRetry={() => setResultFailed(false)} />
        ) : (
          <Loading />
        )}
      </AssessmentShell>
    )
  }

  if (step === 'contact') {
    return (
      <AssessmentShell title={assessment.title} description={assessment.summary} focus>
        <ContactForm
          assessment={assessment}
          onBack={() => go(questions.length - 1, true)}
          onSubmit={submit}
          onAnswerIssue={(questionId) => {
            const index = questions.findIndex((question) => question.id === questionId)
            go(index === -1 ? 0 : index)
          }}
        />
      </AssessmentShell>
    )
  }

  if (typeof step === 'number') {
    const question = questions[step]
    const last = step === questions.length - 1
    return (
      <AssessmentShell title={assessment.title} description={assessment.summary} focus>
        <Question
          key={question.id}
          question={question}
          index={step}
          total={questions.length}
          value={attempt.answers[question.id] ?? ''}
          onAnswer={(option) => answer(question.id, option)}
          onNext={() => go(last ? 'contact' : step + 1)}
          onBack={() => go(step === 0 ? 'intro' : step - 1, true)}
        />
      </AssessmentShell>
    )
  }

  return (
    <AssessmentShell title={assessment.title} description={assessment.summary}>
      <Intro
        assessment={assessment}
        answered={attempt.token ? 0 : answered}
        onBegin={begin}
        onShowResult={attempt.token ? () => go('result') : undefined}
      />
    </AssessmentShell>
  )
}
