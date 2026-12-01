// Writes public/sitemap.xml for every route, product and seed. Runs before each build (npm "prebuild").
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SITE = 'https://www.induscropcare.in'
const read = f => JSON.parse(readFileSync(resolve(root, 'src/data', f), 'utf8'))
const products = read('products.json').filter(p => p.isPublished !== false)
const seeds = read('seeds.json').filter(s => s.isPublished !== false)
const today = new Date().toISOString().slice(0, 10)

const urls = [
  { loc: '/', pri: '1.0', freq: 'weekly' },
  { loc: '/products', pri: '0.9', freq: 'weekly' },
  { loc: '/seeds', pri: '0.9', freq: 'monthly' },
  { loc: '/about', pri: '0.7', freq: 'monthly' },
  { loc: '/gallery', pri: '0.6', freq: 'monthly' },
  { loc: '/contact', pri: '0.7', freq: 'yearly' },
  ...products.map(p => ({ loc: `/products/${p.slug}`, pri: '0.8', freq: 'monthly', img: p.imageUrl })),
  ...seeds.map(s => ({ loc: `/seeds/${s.slug}`, pri: '0.8', freq: 'monthly', img: s.imageUrl })),
]
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(u => `  <url><loc>${esc(SITE + (u.loc === '/' ? '/' : u.loc))}</loc><lastmod>${today}</lastmod><changefreq>${u.freq}</changefreq><priority>${u.pri}</priority>${u.img ? `<image:image><image:loc>${esc(SITE + u.img)}</image:loc></image:image>` : ''}</url>`).join('\n')}
</urlset>
`
writeFileSync(resolve(root, 'public/sitemap.xml'), xml)
console.log(`sitemap.xml: ${urls.length} URLs (${products.length} products, ${seeds.length} seeds)`)
