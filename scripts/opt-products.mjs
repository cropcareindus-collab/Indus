// One-off: WebP copies of every product packshot (600 + 300 wide) and card image. Sequential to keep RAM low.
import sharp from 'sharp'
import { readdirSync, existsSync, statSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const src = resolve(root, 'public/images/indus-products'), out = resolve(root, 'public/media/opt/products')
sharp.concurrency(1); sharp.cache(false)
let n = 0
for (const f of readdirSync(src).filter(f => f.endsWith('.png')).sort()) {
  const base = f.replace(/\.png$/, '')
  const jobs = base.endsWith('-card') ? [[`${base}.webp`, 375]] : [[`${base}-600.webp`, 600], [`${base}-300.webp`, 300]]
  for (const [name, w] of jobs) {
    const o = resolve(out, name)
    if (existsSync(o) && statSync(o).mtimeMs > statSync(resolve(src, f)).mtimeMs) continue
    await sharp(resolve(src, f)).resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toFile(o)
    n++
  }
}
console.log('webp written:', n)
