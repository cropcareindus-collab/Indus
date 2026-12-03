// Admin data layer: bundled JSON baseline + Firestore docs, same merge rule as the public site.
import {
  collection, getDocs, doc, setDoc, deleteDoc, getDoc, serverTimestamp, arrayUnion, arrayRemove, updateDoc, query, orderBy,
} from 'firebase/firestore'
import { db, auth } from './fb'
import { isFresh, SEED_GROUP } from '../lib/live-merge.mjs'

export type Rec = { id: string; [k: string]: any }
export type Kind = 'product' | 'seed'
export type Row = Rec & { _hidden: boolean; _inDb: boolean }

const CLOUD = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string) || 'qnkatbvo'
const PRESET = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string) || 'INDAS AGRI SEED IND PVT LTD'

/** Unsigned upload with the old site's preset. Returns the secure URL. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!/^image\/(jpe?g|png|webp)$/.test(file.type)) throw new Error('Please choose a JPG, PNG or WebP image.')
  if (file.size > 10 * 1024 * 1024) throw new Error('Image is larger than 10 MB.')
  const fd = new FormData()
  fd.append('file', file)
  fd.append('upload_preset', PRESET)
  fd.append('folder', `indas_agri/${folder}`)
  const r = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: 'POST', body: fd })
  const j = await r.json().catch(() => ({}))
  if (!r.ok || !j.secure_url) throw new Error(j?.error?.message || `Upload failed (${r.status})`)
  return String(j.secure_url).replace('/image/upload/', '/image/upload/f_auto,q_auto/')
}

export const VIDEO_MAX_MB = 100
export type VideoUpload = { videoUrl: string; posterUrl: string; width?: number; height?: number }
/** Checks a chosen video before upload. Returns an error message, or '' when it is fine. */
export function videoProblem(file: { type: string; size: number; name?: string }): string {
  const t = file.type || (/\.webm$/i.test(file.name ?? '') ? 'video/webm' : /\.mp4$/i.test(file.name ?? '') ? 'video/mp4' : '')
  if (!/^video\/(mp4|webm)$/.test(t)) return 'Please choose an MP4 or WebM video.'
  if (file.size > VIDEO_MAX_MB * 1024 * 1024) return `Video is larger than ${VIDEO_MAX_MB} MB (this one is ${Math.ceil(file.size / 1024 / 1024)} MB). Please trim or compress it.`
  if (!file.size) return 'This video file is empty.'
  return ''
}
/** Cloudinary poster frame (first frame, JPG) for a Cloudinary video URL. */
export const posterOf = (videoUrl: string) => /res\.cloudinary\.com\/.+\/video\/upload\//.test(videoUrl)
  ? videoUrl.replace('/video/upload/', '/video/upload/so_0,f_jpg,q_auto,w_1280/').replace(/\.(mp4|webm|mov)(\?.*)?$/i, '.jpg')
  : ''

/** Unsigned video upload (same Cloudinary account + preset as images, resource_type video), with progress 0-100. */
export function uploadVideo(file: File, folder: string, onProgress?: (pct: number) => void): Promise<VideoUpload> {
  const bad = videoProblem(file)
  if (bad) return Promise.reject(new Error(bad))
  return new Promise((resolve, reject) => {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('upload_preset', PRESET)
    fd.append('folder', `indas_agri/${folder}`)
    const x = new XMLHttpRequest()
    x.open('POST', `https://api.cloudinary.com/v1_1/${CLOUD}/video/upload`)
    x.upload.onprogress = e => { if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100)) }
    x.onerror = () => reject(new Error('Upload failed. Check your internet and try again.'))
    x.onload = () => {
      let j: any = {}
      try { j = JSON.parse(x.responseText) } catch { /* not JSON */ }
      if (x.status < 200 || x.status >= 300 || !j.secure_url) return reject(new Error(j?.error?.message || `Upload failed (${x.status})`))
      const videoUrl = String(j.secure_url)
      resolve({ videoUrl, posterUrl: posterOf(videoUrl), width: Number(j.width) || undefined, height: Number(j.height) || undefined })
    }
    x.send(fd)
  })
}

export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90)

type Vis = { hiddenIds: string[]; deletedIds: string[] }
const visRef = () => doc(db, 'siteSettings', 'catalogVisibility')
export async function getVis(): Promise<Vis> {
  const s = await getDoc(visRef())
  const d = s.data() ?? {}
  return { hiddenIds: d.hiddenIds ?? [], deletedIds: d.deletedIds ?? [] }
}
async function setVis(id: string, change: 'hide' | 'show' | 'delete') {
  const by = auth.currentUser?.email ?? ''
  const patch = change === 'hide' ? { hiddenIds: arrayUnion(id) }
    : change === 'show' ? { hiddenIds: arrayRemove(id), deletedIds: arrayRemove(id) }
    : { deletedIds: arrayUnion(id), hiddenIds: arrayRemove(id) }
  await setDoc(visRef(), { ...patch, updatedAt: serverTimestamp(), updatedBy: by }, { merge: true })
}

async function bundled(kind: Kind | 'gallery'): Promise<Rec[]> {
  if (kind === 'product') return (await import('../data/products.json')).default as Rec[]
  if (kind === 'seed') return (await import('../data/seeds.json')).default as Rec[]
  return (await import('../data/gallery.json')).default as Rec[]
}

/** Everything the admin manages for one kind, with hidden state. */
export async function listRows(kind: Kind | 'gallery'): Promise<Row[]> {
  const coll = kind === 'gallery' ? 'gallery' : 'products'
  const [base, snap, vis] = await Promise.all([bundled(kind), getDocs(collection(db, coll)), getVis()])
  const docs = snap.docs.map(d => ({ ...d.data(), id: d.id }) as Rec)
    .filter(d => kind === 'gallery' || (kind === 'seed') === (d.broadGroup === SEED_GROUP))
  const del = new Set(vis.deletedIds), hid = new Set(vis.hiddenIds)
  const map = new Map<string, Row>()
  for (const b of base) map.set(b.id, { ...b, _hidden: b.isPublished === false, _inDb: false })
  for (const d of docs) {
    const fresh = isFresh({ ...d, updatedAt: tsIso(d.updatedAt) })
    if (!fresh && map.has(d.id)) continue
    if (!fresh) continue
    map.set(d.id, { ...(map.get(d.id) ?? {}), ...d, _hidden: d.isPublished === false, _inDb: true })
  }
  return [...map.values()].filter(r => !del.has(r.id)).map(r => ({ ...r, _hidden: r._hidden || hid.has(r.id) }))
}
export const tsIso = (t: any): string | undefined => t?.toDate ? t.toDate().toISOString() : typeof t === 'string' ? t : undefined

const strip = (r: Rec) => Object.fromEntries(Object.entries(r).filter(([k, v]) => !k.startsWith('_') && v !== undefined)) as Rec

export async function saveRow(kind: Kind | 'gallery', r: Rec, isNew: boolean) {
  const coll = kind === 'gallery' ? 'gallery' : 'products'
  const data: Rec = { ...strip(r), updatedAt: serverTimestamp(), updatedBy: auth.currentUser?.email ?? '' }
  if (kind === 'seed') data.broadGroup = SEED_GROUP
  if (isNew) data.createdAt = serverTimestamp()
  await setDoc(doc(db, coll, r.id), data)
  await setVis(r.id, r.isPublished === false ? 'hide' : 'show')
}
export async function setHidden(kind: Kind | 'gallery', r: Row, hidden: boolean) {
  await saveRow(kind, { ...r, isPublished: !hidden }, !r._inDb)
}
export async function removeRow(kind: Kind | 'gallery', r: Row) {
  await deleteDoc(doc(db, kind === 'gallery' ? 'gallery' : 'products', r.id))
  await setVis(r.id, 'delete')
}

/* Categories: built-in lists live in code; admin-made ones in siteSettings/categories (public read, admin write). */
export type CatKind = 'product' | 'gallery'
const catRef = () => doc(db, 'siteSettings', 'categories')
export async function getCustomCats(): Promise<Record<CatKind, string[]>> {
  const d = (await getDoc(catRef())).data() ?? {}
  const arr = (v: unknown) => Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && !!x.trim()) : []
  return { product: arr(d.product), gallery: arr(d.gallery) }
}
export async function addCustomCat(kind: CatKind, name: string) {
  await setDoc(catRef(), { [kind]: arrayUnion(name), updatedAt: serverTimestamp(), updatedBy: auth.currentUser?.email ?? '' }, { merge: true })
}
export async function removeCustomCat(kind: CatKind, name: string) {
  await setDoc(catRef(), { [kind]: arrayRemove(name), updatedAt: serverTimestamp(), updatedBy: auth.currentUser?.email ?? '' }, { merge: true })
}

/* Enquiries */
export async function listEnquiries(): Promise<Rec[]> {
  const s = await getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc')))
  return s.docs.map(d => ({ ...d.data(), id: d.id, createdAt: tsIso(d.data().createdAt) }))
}
export const setEnquiryStatus = (id: string, status: string) => updateDoc(doc(db, 'enquiries', id), { status })

/* Settings */
export async function getGeneral(): Promise<Rec> {
  const base = ((await import('../data/site-settings.json')).default as any).general as Rec
  const s = await getDoc(doc(db, 'siteSettings', 'general'))
  const d = s.data()
  const live = d && isFresh({ updatedAt: tsIso(d.updatedAt) }) ? d : null
  return live ? { ...base, ...live, hero: { ...(base.hero ?? {}), ...(live.hero ?? {}) } } : { ...base }
}
export async function saveGeneral(g: Rec) {
  await setDoc(doc(db, 'siteSettings', 'general'), { ...strip(g), updatedAt: serverTimestamp(), updatedBy: auth.currentUser?.email ?? '' })
}

/* Admin users */
export async function listAdmins(): Promise<Rec[]> {
  const s = await getDocs(collection(db, 'adminUsers'))
  return s.docs.map(d => ({ ...d.data(), id: d.id }))
}
export const saveAdmin = (uid: string, d: Record<string, unknown>) => setDoc(doc(db, 'adminUsers', uid), { ...d, updatedAt: serverTimestamp() }, { merge: true })
export const deleteAdmin = (uid: string) => deleteDoc(doc(db, 'adminUsers', uid))

/* Publish (Vercel deploy hook, via our serverless function) */
export async function publishSite(): Promise<string> {
  const t = await auth.currentUser?.getIdToken()
  const r = await fetch('/api/publish', { method: 'POST', headers: { Authorization: `Bearer ${t}` } })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || `Publish failed (${r.status})`)
  return j.message || 'Website rebuild started. It goes live in about 2 minutes.'
}

export function toCsv(rows: Rec[], cols: string[]) {
  const esc = (v: unknown) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
  return [cols.join(','), ...rows.map(r => cols.map(c => esc(r[c])).join(','))].join('\n')
}
