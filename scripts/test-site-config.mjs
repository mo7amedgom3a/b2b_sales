// npm run test:site-config — runtime site config parsing, pixel fallback and section ordering.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  applySiteSections, numberSections, parseSiteConfig, resolvePixels, validAcId, validGtagId, validMetaId,
} from '../src/lib/siteConfigCore.ts'

const build = [
  { key: 'proof', visible: true, numbered: false },
  { key: 'gaps', visible: true, numbered: true },
  { key: 'demo', visible: false, numbered: false },
  { key: 'how', visible: true, numbered: true },
  { key: 'faq', visible: true, numbered: true },
  { key: 'booking', visible: true, numbered: false },
]

test('ids are validated', () => {
  assert.ok(validMetaId('1234567890123'))
  assert.ok(!validMetaId('12ab'))
  assert.ok(validGtagId('G-ABC123XYZ') && validGtagId('AW-1234567') && validGtagId('GT-ABCD') && validGtagId('DC-ABCD'))
  assert.ok(!validGtagId('UA-1234-1') && !validGtagId('g-abc123') && !validGtagId('G-<script>'))
  assert.ok(validAcId('1000123') && !validAcId('abc'))
})

test('parse drops bad ids, unknown shapes and duplicate sections; never throws', () => {
  assert.equal(parseSiteConfig(null).configured, false)
  assert.equal(parseSiteConfig('x').configured, false)
  assert.equal(parseSiteConfig({ configured: false, pixels: { meta: ['123456'] } }).pixels, null)
  const c = parseSiteConfig({
    configured: true,
    pixels: { meta: ['123456', 'bad', '123456'], gtag: ['G-ABCD1234', 'UA-1'], ac_account_id: '42x' },
    sections: [{ key: 'faq', visible: true }, { key: 'faq', visible: false }, { key: 1 }, 'x', { key: 'how', visible: 'yes' }],
    updated_at: '2026-12-09T10:00:00Z',
  })
  assert.deepEqual(c.pixels, { meta: ['123456'], gtag: ['G-ABCD1234'], ac_account_id: null })
  assert.deepEqual(c.sections, [{ key: 'faq', visible: true }])
})

test('pixels: config when it has a block, else env (placeholders ignored)', () => {
  const env = { meta: '111111, 222222', gtag: 'G-ENVID123', ac: '777' }
  assert.deepEqual(resolvePixels(parseSiteConfig(null), env), { meta: ['111111', '222222'], gtag: ['G-ENVID123'], ac_account_id: '777' })
  assert.deepEqual(resolvePixels(parseSiteConfig(null), { meta: '%VITE_META_PIXEL_IDS%' }), { meta: [], gtag: [], ac_account_id: null })
  const cfg = parseSiteConfig({ configured: true, pixels: { meta: [], gtag: ['G-CONF1234'], ac_account_id: null } })
  assert.deepEqual(resolvePixels(cfg, env), { meta: [], gtag: ['G-CONF1234'], ac_account_id: null })
  const noPixels = parseSiteConfig({ configured: true, pixels: null, sections: [] })
  assert.deepEqual(resolvePixels(noPixels, env).gtag, ['G-ENVID123'])
})

test('sections: config order first, unknown ignored, unlisted keep default and follow', () => {
  const out = applySiteSections(build, [
    { key: 'faq', visible: true }, { key: 'nope', visible: true }, { key: 'demo', visible: true }, { key: 'gaps', visible: false },
  ])
  assert.deepEqual(out.map((s) => `${s.key}:${s.visible}`), ['faq:true', 'demo:true', 'gaps:false', 'proof:true', 'how:true', 'booking:true'])
  assert.deepEqual(applySiteSections(build, null), build)
})

test('numbering follows the new order and skips hidden / unnumbered', () => {
  const out = numberSections(applySiteSections(build, [{ key: 'faq', visible: true }, { key: 'gaps', visible: false }]))
  assert.deepEqual(out.map((s) => [s.key, s.sectionIndex]), [['faq', '01'], ['proof', undefined], ['how', '02'], ['booking', undefined]])
})
