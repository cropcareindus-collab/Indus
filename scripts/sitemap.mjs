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
  ...products.map(p => ({ loc: `/products/${p.slug}`, pri: '0.8', freq: 'monthly', imgs: [[p.imageUrl, `${p.name} ${p.formulation ?? ''} Indus Crop Care pack`], [`/og/${p.slug}.jpg`, `${p.name} (${p.code}) Indus Crop Care`]] })),
  ...seeds.map(s => ({ loc: `/seeds/${s.slug}`, pri: '0.8', freq: 'monthly', imgs: [[s.imageUrl, `${s.name} ${s.code} INDAS seeds`], [`/og/${s.slug}.jpg`, `${s.name} ${s.code} INDAS seeds`]] })),
]
const PAGE_OG = { '/': 'home', '/products': 'products', '/seeds': 'seeds', '/about': 'about', '/gallery': 'gallery', '/contact': 'contact' }
for (const u of urls) if (PAGE_OG[u.loc]) u.imgs = [[`/og/${PAGE_OG[u.loc]}.jpg`, 'Indus Crop Care']]
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(u => `  <url><loc>${esc(SITE + (u.loc === '/' ? '/' : u.loc))}</loc><lastmod>${today}</lastmod><changefreq>${u.freq}</changefreq><priority>${u.pri}</priority>${(u.imgs ?? []).filter(i => i[0]).map(([src]) => `<image:image><image:loc>${esc(SITE + src)}</image:loc></image:image>`).join('')}</url>`).join('\n')}
</urlset>
`
writeFileSync(resolve(root, 'public/sitemap.xml'), xml)
console.log(`sitemap.xml: ${urls.length} URLs (${products.length} products, ${seeds.length} seeds)`)

// llms-full.txt: company summary, contacts, every product (formulation, group, description) and every seed.
const groupOf = c => /insecticide/i.test(c) ? 'Insecticides' : /herbicide/i.test(c) ? 'Herbicides' : /fungicide|antibiotic/i.test(c) ? 'Fungicides & Bactericides' : /bio ?stimulant|growth regulator/i.test(c) ? 'Bio Stimulants & PGR' : /biofert/i.test(c) ? 'Biofertilizers' : /water-soluble/i.test(c) ? 'Water-Soluble Fertilizers' : /organic/i.test(c) ? 'Organic Fertilizers' : /nutrient/i.test(c) || !c?.trim() ? 'Micronutrients' : c.trim()
const short = readFileSync(resolve(root, 'public/llms.txt'), 'utf8').split(/\r?\n## Main pages/)[0].trim()
const groups = [...new Set(products.map(p => groupOf(p.category)))]
const full = [
  short, '',
  '## Main pages',
  ...urls.slice(0, 6).map(u => `- ${SITE}${u.loc === '/' ? '/' : u.loc}`), '',
  ...groups.flatMap(g => [`## ${g} (${products.filter(p => groupOf(p.category) === g).length})`, '',
    ...products.filter(p => groupOf(p.category) === g).flatMap(p => [
      `### ${p.name} (${p.code})`,
      `- URL: ${SITE}/products/${p.slug}`,
      `- Formulation: ${p.formulation ?? 'n/a'}`,
      `- Category: ${p.category}`,
      ...(p.description ? [`- About: ${p.description}`] : []),
      ...((p.specifications ?? []).filter(s => s.value && !/catalogue reference|product name/i.test(s.label)).map(s => `- ${s.label}: ${s.value}`)),
      '']),
  ]),
  `## INDAS F1 hybrid vegetable seeds (${seeds.length})`, '',
  ...seeds.flatMap(s => [
    `### ${s.name} ${s.code}${s.categoryTelugu ? ` (${s.categoryTelugu})` : ''}`,
    `- URL: ${SITE}/seeds/${s.slug}`,
    ...(s.shortDescription ? [`- Summary: ${s.shortDescription}`] : []),
    ...(s.description ? [`- About: ${s.description}`] : []),
    ...(s.teluguDescription ? [`- Telugu: ${s.teluguDescription}`] : []),
    ...((Array.isArray(s.specifications) ? s.specifications : []).filter(x => x.value).map(x => `- ${x.label}: ${x.value}`)),
    '']),
].join('\n')
writeFileSync(resolve(root, 'public/llms-full.txt'), full)
console.log(`llms-full.txt: ${Math.round(full.length / 1024)} KB`)
