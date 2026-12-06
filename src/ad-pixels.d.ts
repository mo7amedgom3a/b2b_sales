// Meta Pixel and Google tag globals, installed by the snippets in index.html.
interface Window {
  fbq?: (command: string, ...args: unknown[]) => void
  gtag?: (command: string, ...args: unknown[]) => void
  dataLayer?: unknown[]
}
