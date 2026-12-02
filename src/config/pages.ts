import registry from './pages.json' with { type: 'json' }

export type TopicKey = 'how' | 'ai' | 'paths' | 'pricing'

export type TopicPage = {
  key: TopicKey
  path: string
  file: string
  /** Short name for nav, footer and «اعرف المزيد» links. */
  label: string
  title: string
  description: string
}

/** The indexed topic pages, in nav order (see pages.json). */
export const topicPages = registry.pages as TopicPage[]

export function topicPage(key: TopicKey): TopicPage {
  const page = topicPages.find((item) => item.key === key)
  if (!page) throw new Error(`Unknown topic page: ${key}`)
  return page
}
