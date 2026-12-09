// ActiveCampaign Site Tracking global, installed by src/lib/pixels.ts.
interface Window {
  vgo?: ((command: string, ...args: unknown[]) => void) & { q?: unknown[][]; l?: number }
}
