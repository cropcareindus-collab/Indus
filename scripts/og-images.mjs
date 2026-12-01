// Per-page share images (1200x630 JPG, < 200 KB) for WhatsApp / Facebook / LinkedIn / X previews.
// Writes public/og/<slug>.jpg for every product and seed + one per main page. One image at a time (low RAM).
// Skips files that already exist; pass --force to rebuild all, or --only=<slug> to rebuild one.
import { readFileSync, existsSync, mkdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import sharp from 'sharp'
import { kindOf, groupOf } from '../src/lib/seo-meta.mjs'

sharp.concurrency(1)
sharp.cache(false)
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pub = p => resolve(root, 'public', p.replace(/^\//, ''))
const outDir = pub('og')
mkdirSync(outDir, { recursive: true })
const FORCE = process.argv.includes('--force')
const ONLY = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7)

const read = f => JSON.parse(readFileSync(resolve(root, 'src/data', f), 'utf8'))
const products = read('products.json').filter(p => p.isPublished !== false)
const seeds = read('seeds.json').filter(s => s.isPublished !== false)
const cutouts = new Set(JSON.parse(readFileSync(pub('media/cutouts/manifest.json'), 'utf8')))

const W = 1200, H = 630
const FONT = "'Segoe UI', 'Segoe UI Variable Display', Arial, sans-serif"
const TE_FONT = "'Nirmala UI', Gautami, sans-serif"
const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
// rough Segoe UI Bold advance widths (em) for fitting headlines
const textW = (s, size) => [...s].reduce((w, c) => w + (/[A-Z0-9]/.test(c) ? 0.66 : /[a-z]/.test(c) ? 0.56 : c === ' ' ? 0.27 : 0.5), 0) * size
const fit = (s, max, start, min) => { let z = start; while (z > min && textW(s, z) > max) z -= 2; return z }
const wrap = (s, size, max, lines = 2) => {
  const out = []; let cur = ''
  for (const w of s.split(/\s+/)) {
    const t = cur ? cur + ' ' + w : w
    if (textW(t, size) > max && cur) { out.push(cur); cur = w } else cur = t
  }
  if (cur) out.push(cur)
  if (out.length > lines) { const keep = out.slice(0, lines); keep[lines - 1] = keep[lines - 1].replace(/\s*\S*$/, '') + '…'; return keep }
  return out
}

let bgCache = null
async function background() {
  if (bgCache) return bgCache
  bgCache = await sharp(pub('media/v2/stage-desktop.webp')).resize(W, H, { fit: 'cover', position: 'right' })
    .blur(2.2).modulate({ brightness: 0.92, saturation: 1.05 }).toBuffer()
  return bgCache
}
let logoCache = null
async function logoChip() {
  if (logoCache) return logoCache
  const logo = await sharp(pub('images/branding/indus/indus-logo.png')).trim({ threshold: 20 }).resize({ height: 64 }).png().toBuffer()
  const m = await sharp(logo).metadata()
  const cw = m.width + 36, ch = 84
  const chip = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${ch}"><rect width="${cw}" height="${ch}" rx="${ch / 2}" fill="#fff"/></svg>`)
  logoCache = { buf: await sharp(chip).composite([{ input: logo, left: 18, top: 10 }]).png().toBuffer(), w: cw, h: ch }
  return logoCache
}

/** overlay = gradient + text; subject = pack/veg placed right. */
async function card({ out, eyebrow, title, sub, sub2, subjectFile, subjectBox, roundSubject }) {
  const dest = resolve(outDir, out + '.jpg')
  if (!FORCE && !ONLY && existsSync(dest)) return false
  const LEFT = 64, MAXW = 640
  const tSize = fit(title, MAXW, 96, 46)
  const tLines = textW(title, tSize) > MAXW ? wrap(title, tSize, MAXW, 2) : [title]
  const subLines = sub ? wrap(sub, 34, MAXW, 2) : []
  let y = 236
  const parts = []
  if (eyebrow) {
    const ew = textW(eyebrow.toUpperCase(), 20) + 44
    parts.push(`<rect x="${LEFT}" y="${y - 34}" width="${ew}" height="46" rx="23" fill="#f2b705"/><text x="${LEFT + 22}" y="${y - 3}" font-family="${FONT}" font-size="20" font-weight="700" letter-spacing="1.2" fill="#10261a">${x(eyebrow.toUpperCase())}</text>`)
    y += 30
  }
  for (const l of tLines) { y += tSize * 0.98; parts.push(`<text x="${LEFT - 3}" y="${y}" font-family="${FONT}" font-size="${tSize}" font-weight="800" letter-spacing="-1.5" fill="#ffffff">${x(l)}</text>`) }
  y += 16
  for (const l of subLines) { y += 42; parts.push(`<text x="${LEFT}" y="${y}" font-family="${FONT}" font-size="34" font-weight="600" fill="#f6e7b0">${x(l)}</text>`) }
  if (sub2) { y += 46; parts.push(`<text x="${LEFT}" y="${y}" font-family="${sub2.te ? TE_FONT : FONT}" font-size="30" font-weight="600" fill="#ffffff" fill-opacity="0.9">${x(sub2.text)}</text>`) }
  parts.push(`<rect x="${LEFT}" y="${H - 86}" width="56" height="4" rx="2" fill="#f2b705"/><text x="${LEFT}" y="${H - 44}" font-family="${FONT}" font-size="27" font-weight="700" fill="#ffffff">www.induscropcare.in</text>`)
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <linearGradient id="g" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#06190f" stop-opacity=".94"/><stop offset=".46" stop-color="#06190f" stop-opacity=".82"/><stop offset=".72" stop-color="#06190f" stop-opacity=".18"/><stop offset="1" stop-color="#06190f" stop-opacity="0"/></linearGradient>
      <linearGradient id="b" x1="0" x2="0" y1="0" y2="1"><stop offset=".6" stop-color="#06190f" stop-opacity="0"/><stop offset="1" stop-color="#06190f" stop-opacity=".55"/></linearGradient>
      <radialGradient id="sh"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/><rect width="${W}" height="${H}" fill="url(#b)"/>
    ${subjectBox ? `<ellipse cx="${subjectBox.cx}" cy="${subjectBox.floor}" rx="${subjectBox.w * 0.5}" ry="26" fill="url(#sh)"/>` : ''}
    ${parts.join('\n')}
  </svg>`
  const layers = [{ input: Buffer.from(overlay), left: 0, top: 0 }]
  const chip = await logoChip()
  layers.push({ input: chip.buf, left: LEFT, top: 52 })
  if (subjectFile && subjectBox) {
    const src = await sharp(subjectFile).metadata()
    const k = Math.min(subjectBox.w / src.width, subjectBox.h / src.height, 1.3) // never blow a small packshot up past 1.3x
    let img = sharp(subjectFile).resize({ width: Math.round(src.width * k), height: Math.round(src.height * k), fit: 'inside', kernel: 'lanczos3' })
    if (roundSubject) {
      const s = subjectBox.w
      img = sharp(subjectFile).resize(s, s, { fit: 'cover' })
      const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}"><rect width="${s}" height="${s}" rx="44" fill="#fff"/></svg>`)
      const rounded = await img.composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()
      const ring = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s + 16}" height="${s + 16}"><rect x="1" y="1" width="${s + 14}" height="${s + 14}" rx="51" fill="#fff" fill-opacity=".92"/></svg>`)
      const framed = await sharp(ring).composite([{ input: rounded, left: 8, top: 8 }]).png().toBuffer()
      layers.push({ input: framed, left: Math.round(subjectBox.cx - (s + 16) / 2), top: Math.round(subjectBox.floor - s - 16) })
    } else {
      const buf = await img.png().toBuffer()
      const m = await sharp(buf).metadata()
      layers.push({ input: buf, left: Math.round(subjectBox.cx - m.width / 2), top: Math.round(subjectBox.floor - m.height) })
    }
  }
  let q = 84, jpg
  do { jpg = await sharp(await background()).composite(layers).jpeg({ quality: q, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer(); q -= 6 } while (jpg.length > 195_000 && q > 50)
  await sharp(jpg).toFile(dest)
  return true
}

const packFile = p => {
  if (cutouts.has(p.slug)) return pub(`media/cutouts/${p.slug}.webp`)
  const m = (p.imageUrl || '').match(/\/images\/indus-products\/(.+)\.png$/)
  if (p.imageUrl && existsSync(pub(p.imageUrl))) return pub(p.imageUrl) // full PNG is the sharpest source
  if (m && existsSync(pub(`media/opt/products/${m[1]}-600.webp`))) return pub(`media/opt/products/${m[1]}-600.webp`)
  return p.imageUrl && existsSync(pub(p.imageUrl)) ? pub(p.imageUrl) : pub('images/branding/indus/indus-emblem-transparent.png')
}
const vegKey = c => c.trim().toLowerCase().replace(/\s+/g, '-')

const jobs = [
  { out: 'home', eyebrow: 'Since 2009 · Hyderabad', title: 'Indus Crop Care', sub: 'Crop protection, plant nutrition and INDAS F1 hybrid seeds', sub2: { text: 'ISO 9001:2015 certified · Telangana' }, subjectFile: pub('media/cutouts/indus-abola.webp'), subjectBox: { cx: 960, floor: 590, w: 330, h: 450 } },
  { out: 'products', eyebrow: '133 products', title: 'Crop Protection & Plant Nutrition', sub: 'Insecticides, herbicides, fungicides, fertilizers, bio products', subjectFile: pub('media/cutouts/indus-abola.webp'), subjectBox: { cx: 1000, floor: 590, w: 300, h: 420 } },
  { out: 'seeds', eyebrow: 'INDAS F1 hybrid seeds', title: 'Vegetable Seeds', sub: 'Bitter gourd, cucumber, okra, chilli, tomato, marigold', sub2: { text: 'హైబ్రిడ్ కూరగాయల విత్తనాలు', te: true }, subjectFile: pub('media/v2/veg/chilli.webp'), subjectBox: { cx: 960, floor: 520, w: 330, h: 330 }, roundSubject: true },
  { out: 'about', eyebrow: 'About us', title: 'Science For Sustainability', sub: 'ISO 9001:2015 certified agri-input company, Hyderabad, since 2009', subjectFile: pub('images/branding/indus/indus-emblem-transparent.png'), subjectBox: { cx: 980, floor: 500, w: 300, h: 300 } },
  { out: 'gallery', eyebrow: 'Gallery', title: 'Field Trials & Farmer Meetings', sub: 'Real photos from Telangana and Andhra Pradesh fields', subjectFile: pub('media/v2/veg/okra.webp'), subjectBox: { cx: 960, floor: 520, w: 330, h: 330 }, roundSubject: true },
  { out: 'contact', eyebrow: 'Contact', title: 'Talk to Indus Crop Care', sub: 'WhatsApp +91 88860 69143 · 040-24110478', sub2: { text: 'Peddaamberpet, Hyderabad' }, subjectFile: pub('images/branding/indus/indus-emblem-transparent.png'), subjectBox: { cx: 980, floor: 500, w: 300, h: 300 } },
  ...products.map(p => ({
    out: p.slug, eyebrow: `${kindOf(p.category)} · ${p.code}`, title: p.name, sub: p.formulation || groupOf(p.category),
    sub2: { text: `${groupOf(p.category)} · Indus Crop Care` },
    subjectFile: packFile(p), subjectBox: { cx: 950, floor: 600, w: 360, h: 500 },
  })),
  ...seeds.map(s => ({
    out: s.slug, eyebrow: `INDAS ${s.code}`, title: s.name.replace(/^F1 Hybrid /i, ''), sub: `F1 hybrid ${s.category.toLowerCase()} seeds`,
    sub2: s.categoryTelugu ? { text: s.categoryTelugu, te: true } : undefined,
    subjectFile: existsSync(pub(`media/v2/veg/${vegKey(s.category)}.webp`)) ? pub(`media/v2/veg/${vegKey(s.category)}.webp`) : pub(s.imageUrl),
    subjectBox: { cx: 950, floor: 540, w: 340, h: 340 }, roundSubject: true,
  })),
]

let made = 0
for (const j of jobs) {
  if (ONLY && j.out !== ONLY) continue
  if (await card(j)) made++
}
const sizes = jobs.map(j => { try { return statSync(resolve(outDir, j.out + '.jpg')).size } catch { return 0 } })
console.log(`og images: ${made} written, ${jobs.length} total, max ${Math.round(Math.max(...sizes) / 1024)} KB, missing ${sizes.filter(s => !s).length}`)
