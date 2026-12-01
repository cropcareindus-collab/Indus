// Build step: merge admin edits saved in Firestore (public read, REST) into src/data/*.json, so prerendered
// SEO pages, sitemap and OG images match the live admin data. Runs on Vercel builds (or FETCH_LIVE=1).
// Any network error leaves the bundled JSON untouched.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fsBase, decodeDoc, mergeLive, publishedQuery, PROD_PROJECT } from '../src/lib/live-merge.mjs'

if (!process.env.VERCEL && process.env.FETCH_LIVE !== '1') { console.log('fetch-live: skipped (local build)'); process.exit(0) }
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const f = n => resolve(root, 'src/data', n)
const read = n => JSON.parse(readFileSync(f(n), 'utf8'))
const FS = fsBase(process.env.FIREBASE_PROJECT_ID || PROD_PROJECT, process.env.FIRESTORE_EMULATOR_HOST || null)

const q = async c => {
  const r = await fetch(`${FS}:runQuery`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(publishedQuery(c)) })
  if (!r.ok) throw new Error(`${c} ${r.status}`)
  return (await r.json()).filter(x => x.document).map(x => decodeDoc(x.document))
}
try {
  const [products, gallery, s] = await Promise.all([q('products'), q('gallery'), fetch(`${FS}/siteSettings?pageSize=50`).then(r => r.json())])
  const settings = Object.fromEntries((s.documents || []).map(d => { const x = decodeDoc(d); return [x.id, x] }))
  const st = read('site-settings.json')
  const m = mergeLive({ products: read('products.json'), seeds: read('seeds.json'), gallery: read('gallery.json'), general: st.general }, { products, gallery, settings })
  if (!m.fresh.length && !Object.values(settings).some(x => x.updatedAt > '2026-12-01') && !gallery.some(x => x.updatedAt > '2026-12-01')) {
    console.log('fetch-live: no admin edits after the v2 baseline')
  } else {
  const clean = a => a.map(x => { const { createdAt: _c, updatedAt: _u, updatedBy: _b, ...rest } = x; return rest })
  writeFileSync(f('products.json'), JSON.stringify(clean(m.products), null, 1))
  writeFileSync(f('seeds.json'), JSON.stringify(clean(m.seeds), null, 1))
  writeFileSync(f('gallery.json'), JSON.stringify(clean(m.gallery), null, 1))
  writeFileSync(f('site-settings.json'), JSON.stringify({ ...st, general: m.general }, null, 1))
  console.log(`fetch-live: merged ${m.fresh.length} product/seed edits; ${m.products.length} products, ${m.seeds.length} seeds, ${m.gallery.length} photos`)
  }
} catch (e) {
  console.log('fetch-live: Firestore not reachable, using bundled data:', e.message)
}
