#!/usr/bin/env node
/**
 * Renders the share image and touch icon from the HTML templates next to this
 * file. Run by hand when the brand copy changes, then commit the outputs:
 *
 *   node scripts/og/render.mjs
 *     → public/og/og-ar.jpg (1200×630)
 *     → public/apple-touch-icon.png (180×180)
 */
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
import { chromium } from 'playwright'

const here = path.dirname(fileURLToPath(import.meta.url))
const publicDir = path.resolve(here, '../../public')

const jobs = [
  { template: 'og-template.html', out: 'og/og-ar.jpg', width: 1200, height: 630, type: 'jpeg' },
  { template: 'icon-template.html', out: 'apple-touch-icon.png', width: 180, height: 180, type: 'png' },
]

const browser = await chromium.launch()
try {
  for (const job of jobs) {
    const page = await browser.newPage({ viewport: { width: job.width, height: job.height } })
    await page.goto(pathToFileURL(path.join(here, job.template)).href)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForLoadState('networkidle')
    const file = path.join(publicDir, job.out)
    await page.screenshot({ path: file, type: job.type, ...(job.type === 'jpeg' ? { quality: 86 } : {}) })
    console.log(`wrote ${path.relative(process.cwd(), file)}`)
    await page.close()
  }
} finally {
  await browser.close()
}
