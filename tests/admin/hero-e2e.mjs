// Admin "Home hero text" -> public home hero (emulators + Vite dev with VITE_USE_EMULATORS=1).
// Usage: node tests/admin/seed-and-rules.mjs && node tests/admin/hero-e2e.mjs [baseUrl]
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PW_PATH || 'C:/Users/chala/AppData/Roaming/npm/node_modules/playwright')

const BASE = process.argv[2] || 'http://127.0.0.1:5181'
const OUT = 'D:/induscropcare/shots/admin'
mkdirSync(OUT, { recursive: true })
let fails = 0
const check = (n, ok, x = '') => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n} ${x}`) }

const browser = await chromium.launch({ args: ['--window-position=-2400,0'] })
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(20000)
const errors = []
page.on('pageerror', e => errors.push(e.message))
try {
  await page.goto(`${BASE}/`)
  const before = (await page.locator('h1').first().innerText()).replace(/\s+/g, ' ')
  check('default hero text', /Advancing Crop Health\. Growing Tomorrow\./.test(before), before)
  check('default gold word', (await page.locator('h1 .text-harvest-500').first().innerText()) === 'Tomorrow.')

  await page.goto(`${BASE}/admin`)
  await page.getByLabel('Email').fill('admin@induscropcare.com')
  await page.getByLabel('Password', { exact: true }).fill('Admin#12345')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('heading', { name: 'Dashboard' }).waitFor()
  await page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'Site settings', exact: true }).click()
  await page.locator('input[name="hero.titleLine1"]').fill('Healthier Fields Today.')
  await page.locator('input[name="hero.titleLine2"]').fill('Stronger Harvests Ahead.')
  await page.locator('input[name="hero.primaryCtaText"]').fill('See all products')
  await page.screenshot({ path: `${OUT}/hero-01-settings.png` })
  await page.getByTestId('save-settings').click()
  await page.getByText('Settings saved.').waitFor()

  await page.goto(`${BASE}/`)
  await page.locator('h1', { hasText: 'Stronger Harvests' }).first().waitFor({ timeout: 15000 })
  const after = (await page.locator('h1').first().innerText()).replace(/\s+/g, ' ')
  check('hero shows the admin title', after === 'Healthier Fields Today. Stronger Harvests Ahead.', after)
  check('last word of line 2 is gold', (await page.locator('h1 .text-harvest-500').first().innerText()) === 'Ahead.')
  check('main button text', await page.getByRole('link', { name: /See all products/ }).first().isVisible())
  await page.screenshot({ path: `${OUT}/hero-02-home.png` })

  // restore (empty fields = default text)
  await page.goto(`${BASE}/admin`)
  await page.getByRole('heading', { name: 'Dashboard' }).waitFor()
  await page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'Site settings', exact: true }).click()
  for (const k of ['titleLine1', 'titleLine2', 'primaryCtaText']) await page.locator(`input[name="hero.${k}"]`).fill('')
  await page.getByTestId('save-settings').click()
  await page.getByText('Settings saved.').waitFor()
  await page.goto(`${BASE}/`)
  await page.locator('h1', { hasText: 'Growing' }).first().waitFor({ timeout: 15000 })
  check('empty fields fall back to the default text', /Advancing Crop Health\. Growing Tomorrow\./.test((await page.locator('h1').first().innerText()).replace(/\s+/g, ' ')))
} catch (e) { check('flow', false, String(e.message).split('\n')[0]) }
check('no page errors', errors.length === 0, errors.join(' | ').slice(0, 300))
await browser.close()
console.log(fails ? `${fails} FAILED` : 'ALL PASS')
process.exit(fails ? 1 : 0)
