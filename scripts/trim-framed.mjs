// QA BUG-03: packshots shown without a cut-out (no or rejected cut-out) had wide white margins and stray edge
// lines, so the pack looked tiny. Crop to the pack (rows/cols with >4% non-white pixels), small even padding,
// and rewrite their -600/-300 WebP copies. Never upscales.
import sharp from 'sharp'
import { readFileSync } from 'node:fs'
const P = JSON.parse(readFileSync('src/data/products.json', 'utf8'))
const cut = new Set(JSON.parse(readFileSync('public/media/cutouts/manifest.json', 'utf8')))
const bad = readFileSync('src/components/home/hooks.ts', 'utf8').match(/BAD_CUTOUTS = new Set\((\[.*?\])\)/)[1]
const BAD = new Set(JSON.parse(bad))
const framed = P.filter(p => !cut.has(p.slug) || BAD.has(p.slug))
for (const p of framed) {
  const src = 'public' + p.imageUrl
  const { data, info } = await sharp(src).flatten({ background: '#fff' }).raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H, channels: C } = info
  const ink = (x, y) => { const i = (y * W + x) * C; return data[i] < 235 || data[i + 1] < 235 || data[i + 2] < 235 }
  const rows = [], cols = new Array(W).fill(0)
  for (let y = 0; y < H; y++) { let n = 0; for (let x = 0; x < W; x++) if (ink(x, y)) { n++; cols[x]++ } rows.push(n) }
  const rT = W * 0.04, cT = H * 0.04
  // longest run of inked rows/cols (gaps up to 2% allowed): drops thin stray scan lines at the edges
  const run = (arr, thr, gapMax) => { let best = [-1, -1], s = -1, last = -1
    arr.forEach((n, i) => { if (n > thr) { if (s < 0 || i - last > gapMax) s = i; last = i; if (last - s > best[1] - best[0]) best = [s, last] } })
    return best }
  let [t, b] = run(rows, rT, Math.max(2, H * 0.02)), [l, r] = run(cols, cT, Math.max(2, W * 0.02))
  if (t < 0 || l < 0 || r - l < W * 0.2 || b - t < H * 0.2) { console.log('skip', p.slug); continue }
  const pad = Math.round(Math.max(r - l, b - t) * 0.03)
  t = Math.max(0, t - pad); l = Math.max(0, l - pad); b = Math.min(H - 1, b + pad); r = Math.min(W - 1, r + pad)
  const base = sharp(src).extract({ left: l, top: t, width: r - l + 1, height: b - t + 1 })
  const name = p.imageUrl.replace(/^.*\//, '').replace(/\.png$/, '')
  for (const w of [600, 300]) await base.clone().resize({ width: w, height: w, fit: 'inside', withoutEnlargement: true }).webp({ quality: 86 }).toFile(`public/media/opt/products/${name}-${w}.webp`)
  console.log(p.slug, `${W}x${H} -> ${r - l + 1}x${b - t + 1}`)
}
