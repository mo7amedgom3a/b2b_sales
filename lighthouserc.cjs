/**
 * Lighthouse CI against the prerendered build (`npm run seo:check`).
 * Uses Playwright's Chromium so no separate Chrome install is needed.
 */
const { chromium } = require('playwright')

const url = (route) => `http://localhost:4319${route}`

const shared = {
  'categories:accessibility': ['error', { minScore: 0.9 }],
  'categories:best-practices': ['warn', { minScore: 0.9 }],
  'categories:performance': ['warn', { minScore: 0.7 }],
  'largest-contentful-paint': ['warn', { maxNumericValue: 4000 }],
  'cumulative-layout-shift': ['warn', { maxNumericValue: 0.1 }],
  'document-title': 'error',
  'meta-description': 'error',
  'http-status-code': 'error',
  'image-alt': 'error',
  'link-text': 'warn',
  'crawlable-anchors': 'warn',
}

module.exports = {
  ci: {
    collect: {
      startServerCommand: 'npx vite preview --port 4319 --strictPort',
      startServerReadyPattern: 'localhost:4319',
      url: [url('/'), url('/minimal'), url('/direct')],
      numberOfRuns: 3,
      chromePath: chromium.executablePath(),
      settings: {
        // Mobile is the default form factor (Google indexes mobile-first).
        chromeFlags: '--headless=new --no-sandbox',
        // Real (devtools) throttling. The default simulated mode mis-models the
        // prerendered page: it scored an empty SPA shell at LCP 1.1 s and the
        // prerendered page at ~6.5 s, while real throttled runs measured the
        // prerendered page faster (LCP 4.5 s vs 5.3 s, FCP 2.5 s vs 3.5 s).
        throttlingMethod: 'devtools',
      },
    },
    assert: {
      // Every matching entry applies, so the patterns must not overlap.
      assertMatrix: [
        {
          // Home: indexable, must score as a launch-ready page.
          matchingUrlPattern: 'localhost:4319/$',
          assertions: {
            ...shared,
            'categories:seo': ['error', { minScore: 0.95 }],
            'is-crawlable': 'error',
            'robots-txt': 'error',
            hreflang: 'error',
            canonical: 'error',
            'llms-txt': 'error',
          },
        },
        {
          // Ad routes are noindex on purpose, so the SEO category is not asserted.
          matchingUrlPattern: '/(minimal|direct)$',
          assertions: shared,
        },
      ],
    },
    upload: { target: 'filesystem', outputDir: '.lighthouseci/reports' },
  },
}
