// QA BUG-08/09/10: password eye, de-duplicated categories + "+ New category", gallery video + custom gallery categories.
// Runs against the Firebase emulators (demo-indus) + Vite dev with VITE_USE_EMULATORS=1. Cloudinary is mocked:
// the "upload" returns a res.cloudinary.com URL, and that URL serves the real local clip tests/admin/fixtures/qa-clip.webm.
// Usage: node tests/admin/qa-admin-e2e.mjs [baseUrl]   (emulators up; seed-and-rules.mjs not required, but harmless)
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync } from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PW_PATH || 'C:/Users/chala/AppData/Roaming/npm/node_modules/playwright')

const BASE = process.argv[2] || 'http://127.0.0.1:5181'
const OUT = 'D:/induscropcare/shots/admin'
mkdirSync(OUT, { recursive: true })
const AUTH = 'http://127.0.0.1:9099', FS = 'http://127.0.0.1:8080/v1/projects/demo-indus/databases/(default)/documents'
const OWNER = { 'Content-Type': 'application/json', Authorization: 'Bearer owner' }
const PNG = readFileSync('public/images/branding/indus/indus-logo.png')
const CLIP = readFileSync('tests/admin/fixtures/qa-clip.webm')
const T = Date.now().toString(36).slice(-5)
const PCAT = `QA Seed Treatment ${T}`, GCAT = `QA Field Videos ${T}`, PNAME = `QA Product ${T}`, GTITLE = `QA demo video ${T}`
const key = s => String(s ?? '').toLowerCase().replace(/[\s\-_]+/g, '')
const slugify = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90)

let fails = 0
const check = (n, ok, x = '') => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  ' + x : ''}`) }
async function step(n, fn) { try { await fn() } catch (e) { check(n, false, String(e.message).split('\n')[0]) } }

// the admin test user (same as seed-and-rules.mjs); EMAIL_EXISTS is fine
await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'admin@induscropcare.com', password: 'Admin#12345', returnSecureToken: true }) }).catch(() => {})

const browser = await chromium.launch({ args: ['--window-position=-2400,0'] })
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
let videoUploads = 0
await ctx.route('https://api.cloudinary.com/**', r => {
  if (r.request().url().includes('/video/upload')) {
    videoUploads++
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ secure_url: `https://res.cloudinary.com/qnkatbvo/video/upload/v1/indas_agri/gallery/qa-${T}.webm`, width: 320, height: 240 }) })
  }
  return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ secure_url: `https://res.cloudinary.com/qnkatbvo/image/upload/v1/indas_agri/test/qa-${T}.png` }) })
})
await ctx.route('https://res.cloudinary.com/**', r => /\.webm(\?|$)/.test(r.request().url())
  ? r.fulfill({ status: 200, contentType: 'video/webm', body: CLIP })
  : r.fulfill({ status: 200, contentType: 'image/png', body: PNG }))
const page = await ctx.newPage()
page.setDefaultTimeout(20000)
page.on('dialog', d => d.accept())
const errors = []
page.on('pageerror', e => errors.push(e.message))
const pw = () => page.locator('#admin-password')
const eye = () => page.getByTestId('pw-toggle')
const nav = async label => page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: label, exact: true }).click()

/* ---------- BUG-08 password eye ---------- */
await step('password eye', async () => {
  await page.goto(`${BASE}/admin`)
  await page.getByRole('heading', { name: 'Sign in' }).waitFor()
  check('eye visible before typing', await eye().isVisible())
  await pw().fill('Secret#123')
  await pw().focus()
  check('eye visible while focused + typed', await eye().isVisible())
  await page.getByLabel('Email').focus()
  check('eye visible after blur', await eye().isVisible())
  check('eye is type=button, labelled Show password, not pressed', (await eye().getAttribute('type')) === 'button' && (await eye().getAttribute('aria-label')) === 'Show password' && (await eye().getAttribute('aria-pressed')) === 'false')

  await eye().click()
  const t0 = Date.now()
  check('click reveals the password', (await pw().getAttribute('type')) === 'text' && (await eye().getAttribute('aria-label')) === 'Hide password' && (await eye().getAttribute('aria-pressed')) === 'true')
  await page.waitForFunction(() => document.querySelector('#admin-password')?.getAttribute('type') === 'password', null, { timeout: 3000 })
  const took = Date.now() - t0
  check('re-masks by itself after ~1 s', took >= 800 && took <= 1600, `${took} ms`)
  check('no sign-in was attempted by the eye', !(await page.getByRole('alert').count()))

  await eye().click(); await page.waitForTimeout(200); await eye().click()
  check('second click while revealed masks at once', (await pw().getAttribute('type')) === 'password')
  // restart: reveal, mask, reveal again -> old timer must not cut the new reveal short
  await eye().click(); await page.waitForTimeout(600); await eye().click(); await eye().click()
  await page.waitForTimeout(700)
  check('repeat clicks restart the timer (still shown 0.7 s after re-reveal)', (await pw().getAttribute('type')) === 'text')
  await page.waitForTimeout(600)
  check('...then masks', (await pw().getAttribute('type')) === 'password')

  await eye().focus(); await page.keyboard.press('Enter')
  check('keyboard Enter on the eye reveals', (await pw().getAttribute('type')) === 'text')
  await page.keyboard.press('Space')
  check('keyboard Space masks again', (await pw().getAttribute('type')) === 'password')

  await page.getByLabel('Email').fill('admin@induscropcare.com')
  await pw().fill('wrong-password')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('alert').filter({ hasText: 'Wrong email or password' }).waitFor()
  check('eye still visible with a validation error', await eye().isVisible())
  // Chromium drops ::-ms-reveal rules from the CSSOM, so check the class + the CSS Vite serves
  const css = await (await fetch(`${BASE}/src/index.css?direct`)).text()
  check('Edge native ::-ms-reveal is hidden by CSS', /hidden::-ms-reveal\s*\{\s*display:\s*none/.test(css) && (await pw().getAttribute('class')).includes('[&::-ms-reveal]:hidden'))
  await page.screenshot({ path: `${OUT}/qa-01-login-eye.png` })

  await page.setViewportSize({ width: 390, height: 844 })
  const b = await eye().boundingBox(), i = await pw().boundingBox()
  check('mobile 390: eye visible inside the field', await eye().isVisible() && b.x + b.width <= i.x + i.width && b.x >= i.x && b.height >= 36, JSON.stringify(b))
  await page.screenshot({ path: `${OUT}/qa-02-login-eye-390.png` })
  await page.setViewportSize({ width: 1440, height: 900 })
})

/* ---------- sign in ---------- */
await pw().fill('Admin#12345')
await page.getByRole('button', { name: 'Sign in' }).click()
await page.getByRole('heading', { name: 'Dashboard' }).waitFor()

/* ---------- BUG-10 product categories ---------- */
const optionValues = () => page.locator('#cat-category option').evaluateAll(o => o.map(x => x.value).filter(Boolean))
await step('product categories', async () => {
  await nav('Products')
  await page.getByTestId('new-item').click()
  const vals = await optionValues()
  const keys = vals.map(key)
  check('new product: category list has no duplicates', new Set(keys).size === keys.length, `${vals.length} options: ${vals.join(' | ')}`)
  check('built-ins come first', vals.slice(0, 3).join() === 'Insecticides,Herbicides,Fungicides')

  await page.getByTestId('cat-category-new').click()
  await page.getByTestId('cat-category-add').click()
  check('blank name is rejected', /Type a category name/.test(await page.getByTestId('cat-category-err').innerText()))
  await page.getByTestId('cat-category-input').fill('  insecticides ')
  await page.getByTestId('cat-category-add').click()
  check('case/space duplicate is rejected', /already exists/.test(await page.getByTestId('cat-category-err').innerText()))
  await page.getByTestId('cat-category-input').fill('Bio-stimulants')
  await page.getByTestId('cat-category-add').click()
  check('hyphen duplicate is rejected', /already exists/.test(await page.getByTestId('cat-category-err').innerText()))
  await page.getByTestId('cat-category-input').fill(`  ${PCAT}  `)
  await page.getByTestId('cat-category-add').click()
  await page.getByTestId('cat-category-input').waitFor({ state: 'detached' })
  check('new category is selected (trimmed)', (await page.locator('#cat-category').inputValue()) === PCAT)
  await page.screenshot({ path: `${OUT}/qa-03-product-new-category.png` })

  await page.locator('input[name="name"]').fill(PNAME)
  await page.locator('input[name="code"]').fill(`QA-${T}`)
  await page.locator('input[name="formulation"]').fill('Testamide 5% WS')
  await page.getByTestId('save').first().click()
  await page.getByText(`${PNAME} saved.`).waitFor()

  await page.reload()
  await page.getByRole('heading', { name: 'Products' }).waitFor()
  await page.getByTestId('new-item').click()
  const after = await optionValues()
  check('new category persists after reload', after.includes(PCAT))
  check('still no duplicates after adding', new Set(after.map(key)).size === after.length)
  await page.getByRole('button', { name: 'Cancel' }).first().click()

  // edit an existing product whose spelling differs from the canonical one only by spacing (Biostimulants vs Bio Stimulants)
  const s = await (await fetch(`${FS}/siteSettings/categories`)).json()
  const stored = (s.fields?.product?.arrayValue?.values ?? []).map(v => v.stringValue)
  check('saved in siteSettings/categories.product', stored.includes(PCAT), JSON.stringify(stored))
})

await step('product with the new category shows on the public site', async () => {
  const slug = slugify(`indus ${PNAME} Testamide 5% WS`)
  await page.goto(`${BASE}/products/${slug}`)
  await page.locator('h1', { hasText: PNAME }).first().waitFor({ timeout: 15000 })
  check('public product page renders the new-category product', true, `/products/${slug}`)
  check('no page errors on the product page', errors.length === 0, errors.join(' | ').slice(0, 200))
})

/* ---------- BUG-09 gallery ---------- */
await step('gallery categories + video', async () => {
  await page.goto(`${BASE}/admin/gallery`)
  await page.getByRole('heading', { name: 'Gallery' }).waitFor()
  await page.getByTestId('new-photo').click()
  const vals = await optionValues()
  check('gallery category list has no duplicates', new Set(vals.map(key)).size === vals.length, vals.join(' | '))
  const builtinTrash = await page.getByTestId('cat-category-trash').count()

  await page.getByTestId('cat-category-new').click()
  await page.getByTestId('cat-category-input').fill('farmer seminars')
  await page.getByTestId('cat-category-add').click()
  check('gallery duplicate of a built-in is rejected', /already exists/.test(await page.getByTestId('cat-category-err').innerText()))
  await page.getByTestId('cat-category-input').fill(GCAT)
  await page.getByTestId('cat-category-add').click()
  await page.getByTestId('cat-category-input').waitFor({ state: 'detached' })
  check('gallery new category selected', (await page.locator('#cat-category').inputValue()) === GCAT)
  const chips = await page.getByTestId('cat-category-customs').locator('li').allInnerTexts()
  check('trash shown only for admin-made categories (none for built-ins)', builtinTrash === chips.length - 1 && chips.some(c => c.includes(GCAT)) && !chips.some(c => /Field Trials|Farmer Interactions|Farmer Seminars|Distribution Network|Corporate Events/.test(c)), chips.join(' | '))

  // wrong type is refused before any upload
  await page.getByTestId('upload-gallery-video').setInputFiles({ name: 'clip.mov', mimeType: 'video/quicktime', buffer: Buffer.from('x') })
  check('MOV is refused with a clear message', /MP4 or WebM/.test(await page.getByTestId('media-err').innerText()) && videoUploads === 0)
  await page.getByTestId('upload-gallery-video').setInputFiles({ name: 'qa-clip.webm', mimeType: 'video/webm', buffer: CLIP })
  await page.getByTestId('video-preview').waitFor()
  check('video preview shows before save', (await page.getByTestId('video-preview').getAttribute('src')).endsWith('.webm') && videoUploads === 1)
  check('poster is the Cloudinary first-frame JPG', /\/video\/upload\/so_0,f_jpg[^/]*\/.+\.jpg$/.test(await page.getByTestId('video-preview').getAttribute('poster')))
  await page.locator('input[name="title"]').fill(GTITLE)
  await page.screenshot({ path: `${OUT}/qa-04-gallery-video-editor.png` })
  await page.getByTestId('save').click()
  await page.getByText('Video saved.').waitFor()
  const id = `g-${slugify(GTITLE).slice(0, 50)}`
  const d = await (await fetch(`${FS}/gallery/${id}`, { headers: OWNER })).json()
  check('saved as a video item', d.fields?.mediaType?.stringValue === 'video' && /\.webm$/.test(d.fields?.videoUrl?.stringValue) && /\.jpg$/.test(d.fields?.posterUrl?.stringValue), JSON.stringify(Object.keys(d.fields ?? {})))

  // deleting a category in use is blocked
  await page.getByTestId(`g-${id}`).getByRole('button', { name: 'Edit' }).click()
  await page.getByTestId('cat-category-customs').locator('li', { hasText: GCAT }).getByTestId('cat-category-trash').click()
  await page.getByTestId('cat-category-confirm-delete').click()
  check('delete blocked while 1 item uses it', /1 gallery item still uses/.test(await page.getByTestId('cat-category-delmsg').innerText()))
  await page.getByRole('button', { name: 'Cancel' }).first().click()

  // public gallery: custom tab + <video>
  await page.goto(`${BASE}/gallery`)
  const tab = page.getByRole('button', { name: new RegExp(GCAT) })
  await tab.waitFor({ timeout: 15000 })
  check('public filter tab for the custom category', true)
  await tab.click()
  const v = page.locator('[data-testid="gallery-video"] video').first()
  await v.waitFor()
  const attrs = await v.evaluate(el => ({ poster: el.getAttribute('poster'), controls: el.controls, inline: el.playsInline, preload: el.preload, src: el.currentSrc || el.src }))
  check('video renders as <video> with poster, controls, playsInline, preload=none', !!attrs.poster && attrs.controls && attrs.inline && attrs.preload === 'none', JSON.stringify(attrs))
  const ready = await v.evaluate(el => new Promise(res => { el.muted = true; el.addEventListener('loadeddata', () => res(el.readyState), { once: true }); el.addEventListener('error', () => res(-1), { once: true }); el.play().catch(() => {}); setTimeout(() => res(el.readyState), 8000) }))
  check('video actually loads and plays (desktop)', ready >= 2, `readyState ${ready}`)
  await page.screenshot({ path: `${OUT}/qa-05-public-gallery-video.png` })
  await page.getByRole('group', { name: 'Filter photos' }).getByRole('button', { name: /^All/ }).click()
  await page.locator('.pg-masonry img').nth(10).waitFor({ state: 'attached' })
  const imgs = await page.locator('.pg-masonry img').count()
  check('photo items unchanged (All tab has images)', imgs > 10, `${imgs} photos`)

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${BASE}/gallery?cat=${slugify(GCAT)}`)
  const vm = page.locator('[data-testid="gallery-video"] video').first()
  await vm.waitFor({ timeout: 15000 })
  await vm.scrollIntoViewIfNeeded()
  const box = await vm.boundingBox()
  check('mobile 390: video visible and fits the screen', !!box && box.width > 100 && box.x >= 0 && box.x + box.width <= 390, JSON.stringify(box))
  await page.screenshot({ path: `${OUT}/qa-06-public-gallery-video-390.png` })
  await page.setViewportSize({ width: 1440, height: 900 })

  // clean up: delete the item (in-page confirm), then the category can be deleted
  await page.goto(`${BASE}/admin/gallery`)
  await page.getByTestId(`gdelete-${id}`).click()
  await page.getByTestId(`gdelete-yes-${id}`).click()
  await page.getByText('Video deleted.').waitFor()
  await page.getByTestId('new-photo').click()
  await page.getByTestId('cat-category-customs').locator('li', { hasText: GCAT }).getByTestId('cat-category-trash').click()
  await page.getByTestId('cat-category-confirm-delete').click()
  await page.getByTestId('cat-category-delmsg').filter({ hasText: 'deleted' }).waitFor()
  const left = await optionValues()
  check('unused custom gallery category deletes', !left.includes(GCAT))
  check('built-ins still there', ['Field Trials & Crop Health', 'Corporate Events'].every(c => left.includes(c)))
  await page.getByRole('button', { name: 'Cancel' }).first().click()
})

/* ---------- clean up the test product + its category (emulator owner access) ---------- */
await step('cleanup', async () => {
  await page.goto(`${BASE}/admin/products`)
  await page.getByRole('heading', { name: 'Products' }).waitFor()
  const row = page.locator('[data-testid^="row-"]', { hasText: PNAME })
  await row.getByRole('button', { name: 'Delete' }).click()
  await page.getByText(`${PNAME} deleted.`).waitFor()
  const s = await (await fetch(`${FS}/siteSettings/categories`, { headers: OWNER })).json()
  const keep = (s.fields?.product?.arrayValue?.values ?? []).filter(v => v.stringValue !== PCAT)
  await fetch(`${FS}/siteSettings/categories?updateMask.fieldPaths=product`, { method: 'PATCH', headers: OWNER, body: JSON.stringify({ fields: { product: { arrayValue: { values: keep } } } }) })
})

check('no page errors', errors.length === 0, errors.join(' | ').slice(0, 300))
await browser.close()
console.log(fails ? `${fails} FAILED` : 'ALL PASS')
process.exit(fails ? 1 : 0)
