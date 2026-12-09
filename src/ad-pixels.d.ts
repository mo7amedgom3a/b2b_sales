// Meta Pixel and Google tag globals, installed by src/lib/pixels.ts.
interface Window {
  fbq?: (command: string, ...args: unknown[]) => void
  gtag?: (command: string, ...args: unknown[]) => void
  dataLayer?: unknown[]
}
