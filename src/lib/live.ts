// Runtime overlay: published admin edits in Firestore (public read, plain REST, no SDK on public pages)
// merged over the bundled JSON. The site works unchanged if Firestore is empty, slow or offline.
import { useSyncExternalStore } from 'react'
import { products, seeds, gallery, site, liveFull, type Product, type Seed, type GalleryItem } from './data'
import { fsBase, decodeDoc, mergeLive, publishedQuery, PROD_PROJECT } from './live-merge.mjs'

const EMU = import.meta.env.VITE_USE_EMULATORS === '1'
export const PROJECT = (import.meta.env.VITE_FIREBASE_PROJECT_ID as string) || (EMU ? 'demo-indus' : PROD_PROJECT)
export const FS = fsBase(PROJECT, EMU ? ((import.meta.env.VITE_FIRESTORE_EMULATOR_HOST as string) || '127.0.0.1:8080') : null)
const CACHE = 'icc-live-v1'
const TTL = 5 * 60 * 1000

let version = 0
let done = false
const subs = new Set<() => void>()
const bump = () => { version++; subs.forEach(f => f()) }

const bundle = { products: products.slice(), seeds: seeds.slice(), gallery: gallery.slice(), general: { ...site } }

type Live = { products: any[]; gallery: any[]; settings: Record<string, any> }

async function query(collectionId: string) {
  const r = await fetch(`${FS}:runQuery`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(publishedQuery(collectionId)) })
  if (!r.ok) throw new Error(`${collectionId} ${r.status}`)
  return ((await r.json()) as { document?: { name: string; fields: Record<string, unknown> } }[]).filter(x => x.document).map(x => decodeDoc(x.document!))
}
async function fetchLive(): Promise<Live> {
  const [p, g, s] = await Promise.all([
    query('products'), query('gallery'),
    fetch(`${FS}/siteSettings?pageSize=50`).then(r => r.ok ? r.json() : { documents: [] }),
  ])
  const settings = Object.fromEntries(((s.documents ?? []) as { name: string; fields: Record<string, unknown> }[]).map(d => { const x = decodeDoc(d); return [x.id, x] }))
  return { products: p, gallery: g, settings }
}

function apply(live: Live) {
  const m = mergeLive(bundle, live)
  products.splice(0, products.length, ...(m.products as Product[]))
  seeds.splice(0, seeds.length, ...(m.seeds as Seed[]))
  gallery.splice(0, gallery.length, ...(m.gallery as GalleryItem[]))
  Object.assign(site, m.general)
  liveFull.clear()
  m.fresh.forEach(d => { if (d.slug && d.isPublished !== false) liveFull.set(d.slug, d as Product) })
}

/** Starts once on boot. Cached for a few minutes per tab to keep Firestore reads low. */
export function startLive() {
  if (typeof window === 'undefined' || done || version) return
  let cached: { t: number; live: Live } | null = null
  try { cached = JSON.parse(sessionStorage.getItem(CACHE) || 'null') } catch { /* ignore */ }
  if (cached && Date.now() - cached.t < TTL && !EMU) { apply(cached.live); done = true; bump(); return }
  const timer = window.setTimeout(() => { if (!done) { done = true; bump() } }, 8000)
  fetchLive()
    .then(live => { apply(live); try { sessionStorage.setItem(CACHE, JSON.stringify({ t: Date.now(), live })) } catch { /* ignore */ } })
    .catch(() => { /* offline or blocked: bundled data stays */ })
    .finally(() => { clearTimeout(timer); done = true; bump() })
}

/** Re-render when live data lands. Returns a number to use in memo deps. */
export function useLive() {
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => version, () => 0)
}
export const liveDone = () => done

/** Saves a contact-form enquiry (public create, validated by the live rules). Never throws. */
export async function saveEnquiry(e: { name: string; phone: string; state?: string; district?: string; interestedProduct?: string; message?: string }) {
  const s = (v: string) => ({ stringValue: v })
  const fields: Record<string, unknown> = {
    name: s(e.name.trim().slice(0, 100)), phone: s(e.phone.trim().slice(0, 20)), status: s('new'),
    createdAt: { timestampValue: new Date().toISOString() },
  }
  if (e.state) fields.state = s(e.state.slice(0, 100))
  if (e.district) fields.district = s(e.district.slice(0, 100))
  if (e.interestedProduct) fields.interestedProduct = s(e.interestedProduct.slice(0, 200))
  fields.message = s(`${(e.message ?? '').trim()}\n\nPage: ${location.href}`.trim().slice(0, 2000))
  try {
    const r = await fetch(`${FS}/enquiries`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }), keepalive: true })
    return r.ok
  } catch { return false }
}

// Start on boot (this module is in the entry chunk via the footer). The admin reads Firestore itself.
if (typeof window !== 'undefined' && !location.pathname.startsWith('/admin')) startLive()
