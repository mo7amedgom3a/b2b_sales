import { ArrowLeft } from 'lucide-react'
import { topicPage } from '../config/pages'
import type { TopicKey } from '../config/pages'

/** «اعرف المزيد» under a compact home section, to its full topic page. */
export function LearnMore({ page, text }: { page: TopicKey; text?: string }) {
  const target = topicPage(page)
  return (
    <p className="learn-more">
      <a href={target.path}>
        {text ?? `اعرف المزيد عن ${target.label}`}
        <ArrowLeft aria-hidden="true" />
      </a>
    </p>
  )
}
