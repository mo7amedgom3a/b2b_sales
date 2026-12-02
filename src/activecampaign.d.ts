// ActiveCampaign Site Tracking global, installed by the snippet in index.html.
interface Window {
  vgo?: ((command: string, ...args: unknown[]) => void) & { q?: unknown[][]; l?: number }
}
