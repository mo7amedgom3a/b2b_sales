import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DirectionProvider } from '@radix-ui/react-direction'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/components.css'
import './index.css'
import './styles/perf.css'
import './styles/refine.css'
import App from './App.tsx'
import { installAnchorScroll } from './lib/anchorScroll'
import { installChunkReload } from './lib/chunkReload'
import { captureAttribution } from './lib/attribution'
import { markTopicVisit } from './lib/tracking'
import { reportTopicVisit } from './lib/knownVisitor'
import { installPixels } from './lib/pixels'
import { isSitePreview } from './lib/preview'
import { installSitePreview } from './lib/siteConfig'

installChunkReload()
if (isSitePreview) {
  // Ops dashboard preview: drafts by postMessage, no pixels or beacons.
  installSitePreview()
} else {
  captureAttribution()
  // An assessment result link is private: its address must not reach the ad platforms.
  if (!/^\/assessments\/[^/]+\/r\//.test(window.location.pathname)) installPixels()
  markTopicVisit()
  reportTopicVisit()
}
installAnchorScroll()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DirectionProvider dir="rtl">
      <App />
    </DirectionProvider>
  </StrictMode>,
)
