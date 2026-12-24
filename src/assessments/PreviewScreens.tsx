import { useEffect, useMemo, useState } from 'react'
import type { MouseEvent } from 'react'
import { previewOriginAllowed } from '../lib/preview'
import { ContactForm } from './ContactForm'
import { Intro } from './Intro'
import { AssessmentShell, Loading } from './parts'
import { ASSESSMENT_PREVIEW_MESSAGE, ASSESSMENT_PREVIEW_READY, sampleResult, toPublic } from './preview'
import type { Draft, Screen } from './preview'
import { Question } from './Question'
import { Result } from './Result'

/** The real screens, fed by the editor's draft. The buttons work; links and sharing do not. */
export function PreviewScreens() {
  const [draft, setDraft] = useState<Draft | null>(null)
  const [screen, setScreen] = useState<Screen>({ seq: 0, name: 'intro' })
  const [answers, setAnswers] = useState<Record<string, string>>({})

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent || !previewOriginAllowed(event.origin)) return
      const data = event.data as { type?: string; draft?: Draft; screen?: Screen } | null
      if (data?.type !== ASSESSMENT_PREVIEW_MESSAGE || !data.draft) return
      setDraft(data.draft)
      const asked = data.screen
      if (asked) setScreen((current) => (asked.seq === current.seq ? current : asked))
    }
    window.addEventListener('message', onMessage)
    window.parent.postMessage({ type: ASSESSMENT_PREVIEW_READY }, '*')
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // No focus here: it would leave the field being typed in.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [screen])

  const assessment = useMemo(() => draft && toPublic(draft), [draft])
  if (!draft || !assessment) {
    return (
      <AssessmentShell title="معاينة" description="" focus>
        <Loading />
      </AssessmentShell>
    )
  }

  const { questions } = assessment
  const go = (name: Screen['name'], id?: string) => setScreen(({ seq }) => ({ seq, name, id }))
  const toQuestion = (index: number) => (questions[index] ? go('question', questions[index].id) : go('contact'))
  const index = Math.max(0, questions.findIndex((question) => question.id === screen.id))
  const question = questions[index]
  const result = screen.name === 'result' ? sampleResult(draft, screen.id) : null

  const stopLinks = (event: MouseEvent) => {
    if (!(event.target as Element).closest('a, .as-share')) return
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <div onClickCapture={stopLinks}>
      <AssessmentShell title={assessment.title} description={assessment.summary} focus={screen.name === 'question' || screen.name === 'contact'}>
        {screen.name === 'question' && question ? (
          <Question
            key={question.id}
            question={question}
            index={index}
            total={questions.length}
            value={answers[question.id] ?? ''}
            onAnswer={(option) => setAnswers((current) => ({ ...current, [question.id]: option }))}
            onNext={() => toQuestion(index + 1)}
            onBack={() => (index ? toQuestion(index - 1) : go('intro'))}
          />
        ) : screen.name === 'contact' ? (
          <ContactForm
            assessment={assessment}
            onBack={() => toQuestion(questions.length - 1)}
            onSubmit={async () => go('result')}
            onAnswerIssue={() => undefined}
          />
        ) : result ? (
          <Result result={result} slug="preview" token="" />
        ) : (
          <Intro assessment={assessment} answered={0} onBegin={() => toQuestion(0)} />
        )}
      </AssessmentShell>
    </div>
  )
}
