// QA report public checks (BUG-01, 03, 05, 07, 12) against a running dev/preview server. node tests/qa-public.mjs [base]
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('C:/Users/chala/AppData/Roaming/npm/node_modules/playwright')
const BASE = process.argv[2] || 'http://127.0.0.1:5191'
const OUT = 'D:/induscropcare/shots/qa'
const res = []
const ok = (name, pass, info = '') => { res.push({ name, pass, info }); console.log(pass ? 'PASS' : 'FAIL', name, info) }
const b = await chromium.launch()
for (const vp of [{ w: 1440, h: 900, tag: 'desk' }, { w: 390, h: 844, tag: 'mob' }]) {
  const pg = await b.newPage({ viewport: { width: vp.w, height: vp.h } })
  const errs = []; pg.on('pageerror', e => errs.push(e.message))
  await pg.goto(BASE + '/products', { waitUntil: 'networkidle', timeout: 60000 })
  const input = pg.locator('input[type=search]')
  await input.scrollIntoViewIfNeeded(); await pg.mouse.wheel(0, 60); await pg.waitForTimeout(600)
  const y0 = await pg.evaluate(() => scrollY)
  await input.click(); await input.pressSequentially('abo', { delay: 120 }); await pg.waitForTimeout(800)
  await input.press('Backspace'); await pg.waitForTimeout(500)
  const y1 = await pg.evaluate(() => scrollY), focused = await pg.evaluate(() => document.activeElement?.getAttribute('type'))
  ok(`${vp.tag} BUG-01 search keeps scroll + focus`, Math.abs(y1 - y0) < 40 && focused === 'search', `y ${y0}->${y1}, focus ${focused}`)
  await input.fill(''); await pg.waitForTimeout(600)
  // BUG-12: scroll deep into the grid, click a chip
  await pg.evaluate(() => document.getElementById('results').scrollIntoView()); await pg.mouse.wheel(0, 1400); await pg.waitForTimeout(700)
  await pg.evaluate(() => scrollTo(0, document.getElementById('catalogue').offsetTop + 10)); await pg.waitForTimeout(500)
  await pg.mouse.wheel(0, 900); await pg.waitForTimeout(600)
  const chip = pg.getByRole('button', { name: /Fungicides/ }).first()
  await chip.scrollIntoViewIfNeeded(); await pg.waitForTimeout(300)
  await chip.click(); await pg.waitForTimeout(1500)
  const st = await pg.evaluate(() => ({ y: scrollY, h: document.getElementById('results').getBoundingClientRect().top, t: document.getElementById('results').textContent, url: location.search }))
  ok(`${vp.tag} BUG-12 chip filters without jumping to top`, st.y > 300 && st.h > -10 && st.h < vp.h && /Fungicides/.test(st.t) && /group=/.test(st.url), JSON.stringify(st))
  await pg.screenshot({ path: `${OUT}/products-chip-${vp.tag}.png` })
  // BUG-07
  await pg.goto(BASE + '/products/indus-chlordin', { waitUntil: 'networkidle', timeout: 60000 })
  const nav = pg.getByRole('navigation', { name: /four at a time/ })
  await nav.scrollIntoViewIfNeeded(); await pg.waitForTimeout(500)
  const names = async () => pg.locator('#more-products').locator('xpath=ancestor::section').locator('h3').allTextContents()
  const c0 = (await nav.textContent()).replace(/\s+/g, ' '), n0 = await names()
  await pg.getByRole('button', { name: 'Next four products' }).click(); await pg.waitForTimeout(500)
  const c1 = (await nav.textContent()).replace(/\s+/g, ' '), n1 = await names()
  await pg.getByRole('button', { name: 'Previous four products' }).click(); await pg.waitForTimeout(500)
  const n2 = await names()
  ok(`${vp.tag} BUG-07 NEXT/PREVIOUS four`, n0.length === 4 && n1.length === 4 && !n1.some(x => n0.includes(x)) && n2.join() === n0.join() && /PREVIOUS/.test(c0) && /NEXT/.test(c0) && c0 !== c1 && !/CROMA|BUILDOX/.test(c0), `${c0} | ${c1} | ${n0.join(',')} -> ${n1.join(',')}`)
  await pg.screenshot({ path: `${OUT}/detail-nav-${vp.tag}.png` })
  // first / last batch
  await pg.goto(BASE + '/products/indus-raana', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {})
  // BUG-03 framed pack
  await pg.goto(BASE + '/products/indus-trishul', { waitUntil: 'networkidle', timeout: 60000 }); await pg.waitForTimeout(1200)
  await pg.screenshot({ path: `${OUT}/trishul-${vp.tag}.png` })
  await pg.goto(BASE + '/products/indus-hiker', { waitUntil: 'networkidle', timeout: 60000 }); await pg.waitForTimeout(1200)
  await pg.screenshot({ path: `${OUT}/hiker-${vp.tag}.png` })
  ok(`${vp.tag} no page errors`, errs.length === 0, errs.slice(0, 3).join(' | '))
  await pg.close()
}
// BUG-05 / 04 home sections (desktop)
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } })
await pg.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 60000 })
const proof = pg.locator('#proof-h'); await proof.scrollIntoViewIfNeeded(); await pg.waitForTimeout(800)
for (let i = 0; i < 4; i++) { await pg.getByRole('button', { name: /next/i }).first().click().catch(() => {}); await pg.waitForTimeout(900) }
await pg.screenshot({ path: `${OUT}/home-proof-05.png` })
const lead = pg.getByText('K. Narendranath Dut').first(); await lead.scrollIntoViewIfNeeded(); await pg.mouse.wheel(0, -250); await pg.waitForTimeout(900)
await pg.screenshot({ path: `${OUT}/home-leaders.png` })
await b.close()
console.log(res.filter(r => r.pass).length + '/' + res.length + ' passed')
