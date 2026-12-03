// Post-build: writes dist/<route>/index.html for every route with the route's own <title>, meta
// description, canonical, Open Graph / Twitter tags, JSON-LD and a static content block inside #root
// (React's createRoot replaces it on mount). Link-preview crawlers (WhatsApp, Facebook, LinkedIn, X)
// do not run JS, so this is what they see. Also writes dist/404.html.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import {
  SITE, PAGES, PAGE_OG, ogFor, abs, pageUrl, groupOf, kindOf, siteGraph, breadcrumbLd, productLd, seedLd, itemListLd, ldJson,
  productTitle, productDescription, productAlt, seedTitle, seedDescription, seedAlt, waEnquiry,
} from '../src/lib/seo-meta.mjs'
import { heroText } from '../src/lib/hero-text.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')
const read = f => JSON.parse(readFileSync(resolve(root, 'src/data', f), 'utf8'))
const products = read('products.json').filter(p => p.isPublished !== false)
const seeds = read('seeds.json').filter(s => s.isPublished !== false)
const cutouts = new Set(JSON.parse(readFileSync(resolve(root, 'public/media/cutouts/manifest.json'), 'utf8')))
const BASE_GROUPS = ['Insecticides', 'Herbicides', 'Fungicides & Bactericides', 'Bio Stimulants & PGR', 'Biofertilizers', 'Water-Soluble Fertilizers', 'Organic Fertilizers', 'Micronutrients']
// + admin-made categories (QA BUG-10), each its own group after the built-in eight
const GROUP_ORDER = [...BASE_GROUPS, ...[...new Set(products.map(p => groupOf(p.category)))].filter(g => !BASE_GROUPS.includes(g)).sort()]
const slugify = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const e = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const template = readFileSync(resolve(dist, 'index.html'), 'utf8')
// the shipped home shell (first-paint hero) stays as-is for "/"
const rootOpen = template.indexOf('<div id="root">')
const bodyClose = template.lastIndexOf('</body>')
const rootClose = template.lastIndexOf('</div>', bodyClose)
if (rootOpen < 0 || rootClose < rootOpen) throw new Error('prerender: #root not found in dist/index.html')
const ht = heroText(read('site-settings.json').general)
// the home shell's h1 follows admin > Settings > Home hero text (same words + gold last word as the React hero)
const homeShell = template.slice(rootOpen + '<div id="root">'.length, rootClose)
  .replace(/<h1>[\s\S]*?<\/h1>/, () => `<h1>${e(ht.line1)} ${ht.lead ? e(ht.lead) + ' ' : ''}<b>${e(ht.accent)}</b></h1>`)

// strip the template's own SEO tags; each route gets a fresh set
const stripped = template
  .replace(/\s*<title>[\s\S]*?<\/title>/, '')
  .replace(/\s*<meta\s+name="(description|robots|twitter:[^"]+)"[^>]*>/g, '')
  .replace(/\s*<meta\s+property="og:[^"]+"[^>]*>/g, '')
  .replace(/\s*<link\s+rel="canonical"[^>]*>/g, '')
  .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')

function head({ title, description, path, image, imageAlt, type = 'website', ld = [], noindex }) {
  const url = pageUrl(path), img = abs(image)
  const m = [
    `<title>${e(title)}</title>`,
    `<meta name="description" content="${e(description)}" />`,
    `<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />`,
    noindex ? '' : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="Indus Crop Care" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${e(title)}" />`,
    `<meta property="og:description" content="${e(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:secure_url" content="${img}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${e(imageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${e(title)}" />`,
    `<meta name="twitter:description" content="${e(description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    `<meta name="twitter:image:alt" content="${e(imageAlt)}" />`,
    `<script type="application/ld+json">${ldJson(siteGraph())}</script>`,
    ...ld.map(o => `<script type="application/ld+json" data-page="seo">${ldJson(o)}</script>`),
  ].filter(Boolean)
  return '\n    ' + m.join('\n    ')
}

const CSS = `<style>.pr{font-family:Inter,system-ui,sans-serif;color:#10261a;background:#f7f5ee}.pr a{color:inherit}.pr-h{position:relative;background:#06281a;color:#fff;padding:112px max(20px,calc((100vw - 1240px)/2)) 56px;min-height:74svh;box-sizing:border-box;border-radius:0 0 36px 36px;display:flex;flex-direction:column;justify-content:flex-end}.pr-h h1{font-family:Manrope,Inter,system-ui,sans-serif;font-weight:800;letter-spacing:-.045em;line-height:.95;font-size:clamp(40px,7vw,76px);margin:12px 0 0}.pr-h .f{font-family:Manrope,Inter,sans-serif;font-weight:800;font-size:clamp(22px,3vw,32px);color:#f6e7b0;margin:12px 0 0}.pr-h p{max-width:600px;color:rgba(255,255,255,.85);font-size:16px;line-height:1.6}.pr-c{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}.pr-c li,.pr-c a{display:inline-flex;min-height:40px;align-items:center;border-radius:999px;padding:0 14px;background:rgba(255,255,255,.12);font-size:13px;font-weight:700;text-decoration:none}.pr-h .pk{position:absolute;right:max(20px,calc((100vw - 1240px)/2));bottom:40px;max-height:52svh;max-width:34vw;width:auto;height:auto;object-fit:contain}.pr-h.bg{min-height:96svh;overflow:hidden;isolation:isolate;background:#06281a}.pr-bg{position:absolute;left:0;top:0;width:100%;height:96svh;z-index:-2}.pr-bg img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover}.pr-h.bg:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(8,30,18,.62) 0%,rgba(8,30,18,.15) 28%,rgba(8,30,18,.3) 52%,rgba(8,30,18,.9) 100%)}.pr-b{padding:48px max(20px,calc((100vw - 1240px)/2));line-height:1.65}.pr-b h2{font-family:Manrope,Inter,sans-serif;font-size:26px;letter-spacing:-.02em}.pr-b ul{padding-left:18px}.pr-b table{border-collapse:collapse}.pr-b td,.pr-b th{padding:6px 14px 6px 0;text-align:left;vertical-align:top}.pr-crumb{font-size:13px;color:rgba(255,255,255,.75)}.pr-crumb a{text-decoration:none}.pr-cta{display:inline-flex;min-height:48px;align-items:center;border-radius:999px;padding:0 22px;background:#f2b705;color:#10261a!important;font-weight:700;text-decoration:none;margin-top:20px;align-self:flex-start}@media(max-width:767px){.pr-h .pk{position:static;max-width:60vw;max-height:36svh;margin:0 auto 12px;order:-1}}</style>`

const crumbsHtml = items => `<nav class="pr-crumb" aria-label="Breadcrumb">${items.map((c, i) => i < items.length - 1 ? `<a href="${c.path}">${e(c.name)}</a> / ` : `<span>${e(c.name)}</span>`).join('')}</nav>`
const page = ({ crumbs, eyebrow, h1, sub, intro, img, imgAlt, cta, body, bg }) => `${CSS}<div class="pr"><header class="pr-h${bg ? ' bg' : ''}">${bg ?? ''}${crumbs ? crumbsHtml(crumbs) : ''}${img ? `<img class="pk" src="${img}" alt="${e(imgAlt)}" width="600" height="800" />` : ''}${eyebrow ? `<ul class="pr-c">${eyebrow}</ul>` : ''}<h1>${e(h1)}</h1>${sub ? `<p class="f">${e(sub)}</p>` : ''}${intro ? `<p>${e(intro)}</p>` : ''}${cta ? `<a class="pr-cta" href="${cta.href}" rel="noopener">${e(cta.label)}</a>` : ''}</header><main class="pr-b">${body ?? ''}</main></div>`
const list = items => `<ul>${items.map(i => `<li><a href="${i.path}">${e(i.name)}</a>${i.note ? `: ${e(i.note)}` : ''}</li>`).join('')}</ul>`
const groupLinks = () => list(GROUP_ORDER.map(g => ({ name: `${g} (${products.filter(p => groupOf(p.category) === g).length})`, path: `/products?group=${slugify(g)}` })))
const packImg = p => cutouts.has(p.slug) ? `/media/cutouts/${p.slug}.webp` : (p.imageUrl?.match(/\/images\/indus-products\/(.+)\.png$/) ? `/media/opt/products/${p.imageUrl.match(/\/images\/indus-products\/(.+)\.png$/)[1]}-600.webp` : p.imageUrl)
const vegImg = s => { const k = s.category.trim().toLowerCase().replace(/\s+/g, '-'); return existsSync(resolve(root, `public/media/v2/veg/${k}.webp`)) ? `/media/v2/veg/${k}.webp` : s.imageUrl }


// First-paint hero photo (96svh, never the full viewport: Chrome ignores full-viewport images as LCP background): the SAME file + srcset/sizes the React hero picks (StageScene, PageHero, SeedDetail), so the
// largest paint happens from the HTML (fetchpriority high) and React's later paint of the cached image is not a new LCP.
const STAGE_BG = '<picture class="pr-bg"><source media="(max-width: 767px)" srcset="/media/v2/stage-mobile-sm.webp 470w, /media/v2/stage-mobile-860.webp 860w, /media/v2/stage-mobile.webp 1080w" sizes="100vw" /><img src="/media/v2/stage-desktop.webp" srcset="/media/v2/stage-desktop-sm.webp 836w, /media/v2/stage-desktop.webp 1920w" sizes="100vw" alt="" fetchpriority="high" width="1920" height="1080" /></picture>'
const heroBg = image => {
  const set = image.endsWith('-1920.webp') ? `${image.replace('-1920.webp', '-900.webp')} 900w, ${image} 1920w` : `${image.replace('-1600.webp', '-800.webp')} 800w, ${image} 1600w`
  const mob = image.replace(/-(1600|1920)\.webp$/, '-m.webp')
  return `<picture class="pr-bg"><source media="(max-aspect-ratio: 1/1)" srcset="${mob}" /><img src="${image}" srcset="${set}" sizes="100vw" alt="" fetchpriority="high" /></picture>`
}
const cropScene = c => `/media/v2/crops/${({ okra: 'okra', chilli: 'chilli', tomato: 'tomato' })[c.trim().toLowerCase()] ?? 'okra'}-1600.webp`

const routes = []
const add = r => routes.push(r)
const pg = (path, extra) => ({ path, ...PAGES[path], image: ogFor(PAGE_OG[path]), imageAlt: PAGES[path].alt, ...extra })

add(pg('/', {
  ld: [],
  html: `${homeShell}${CSS}<div class="pr"><main class="pr-b"><h2>Crop protection, plant nutrition and INDAS F1 hybrid seeds</h2><p>Indus Crop Care Pvt. Ltd. is a Hyderabad, Telangana agri-input company (since 2009, ISO 9001:2015 certified): పురుగు మందులు, కలుపు మందులు, ఎరువులు and INDAS F1 hybrid vegetable seeds for farmers in Telangana, Andhra Pradesh, Karnataka, Maharashtra and Tamil Nadu.</p><h2>Product groups</h2>${groupLinks()}<h2>Featured products</h2>${list(products.filter(p => p.isFeatured).slice(0, 12).map(p => ({ name: `${p.name} (${p.code})`, path: `/products/${p.slug}`, note: p.formulation })))}<h2>INDAS F1 hybrid seeds</h2>${list(seeds.map(s => ({ name: `${s.name} ${s.code}`, path: `/seeds/${s.slug}`, note: s.categoryTelugu })))}<p><a href="/about">About us</a> · <a href="/gallery">Gallery</a> · <a href="/contact">Contact</a> · WhatsApp +91 88860 69143</p></main></div>`,
}))
add(pg('/products', {
  ld: [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }]), itemListLd('Indus Crop Care products', products.map(p => ({ name: `${p.name} (${p.code})`, path: `/products/${p.slug}` })))],
  html: page({ bg: STAGE_BG, crumbs: [{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }], h1: 'Crop protection & plant nutrition products', intro: `${products.length} Indus Crop Care products: insecticides (పురుగు మందులు), herbicides (కలుపు మందులు), fungicides, fertilizers (ఎరువులు), micronutrients and bio products, each with code, formulation and specifications.`,
    body: `<h2>Product groups</h2>${groupLinks()}${GROUP_ORDER.map(g => `<h2>${e(g)}</h2>${list(products.filter(p => groupOf(p.category) === g).map(p => ({ name: `${p.name} (${p.code})`, path: `/products/${p.slug}`, note: p.formulation })))}`).join('')}` }),
}))
add(pg('/seeds', {
  ld: [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Seeds', path: '/seeds' }]), itemListLd('INDAS F1 hybrid vegetable seeds', seeds.map(s => ({ name: `${s.name} ${s.code}`, path: `/seeds/${s.slug}` })))],
  html: page({ bg: heroBg('/media/v2/crops/okra-1600.webp'), crumbs: [{ name: 'Home', path: '/' }, { name: 'Seeds', path: '/seeds' }], h1: 'INDAS F1 hybrid vegetable seeds', intro: `${seeds.length} INDAS F1 hybrid varieties from Indus Crop Care: bitter gourd, cucumber, okra, chilli, tomato and marigold, with Telugu details, season and harvest days.`,
    body: list(seeds.map(s => ({ name: `${s.name} ${s.code}`, path: `/seeds/${s.slug}`, note: [s.categoryTelugu, s.shortDescription].filter(Boolean).join(' · ') }))) }),
}))
add(pg('/about', {
  ld: [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }])],
  html: page({ bg: heroBg('/media/v2/aerial-field-1920.webp'), crumbs: [{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }], h1: 'About Indus Crop Care', sub: 'Science For Sustainability', intro: 'Indus Crop Care Pvt. Ltd. is an ISO 9001:2015 certified agri-input company from Telangana, working since 2009 on crop protection, plant nutrition, bio products and INDAS F1 hybrid seeds.',
    body: `<h2>Offices</h2><p>Corporate office: Apple Avenues, Plot No. 50, Peddaamberpet, Near ORR-Vijayawada Highway, Beside Indian Oil Petrol Pump, Hyderabad 501505.</p><p>Registered office: Sy. No. 627/E1, D. No. 17-88/3, Narayanagiri Road, Bhoodhan Pochampally (V&amp;M), Yadadri Bhuvanagiri Dist, Telangana 508284.</p><h2>Product groups</h2>${groupLinks()}` }),
}))
add(pg('/gallery', {
  ld: [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Gallery', path: '/gallery' }])],
  html: page({ bg: heroBg('/media/v2/gallery-hero-1600.webp'), crumbs: [{ name: 'Home', path: '/' }, { name: 'Gallery', path: '/gallery' }], h1: 'Gallery: field trials, farmers and events', intro: 'Real photos from Indus Crop Care field trials, farmer meetings, seminars, dealer network and corporate events across Telangana and Andhra Pradesh.', body: `<p><a href="/products">Products</a> · <a href="/seeds">Seeds</a> · <a href="/contact">Contact</a></p>` }),
}))
add(pg('/contact', {
  ld: [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }])],
  html: page({ bg: heroBg('/media/v2/crops/maize-1600.webp'), crumbs: [{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }], h1: 'Contact Indus Crop Care', intro: 'WhatsApp and customer care +91 88860 69143 · Telephone 040-24110478 · info@induscropcare.com', cta: { href: waEnquiry('Hello Indus Crop Care,', '/contact'), label: 'WhatsApp now' },
    body: `<h2>Corporate office</h2><p>Apple Avenues, Plot No. 50, Peddaamberpet, Near ORR-Vijayawada Highway, Beside Indian Oil Petrol Pump, Hyderabad, Telangana 501505.</p><h2>Registered office</h2><p>Sy. No. 627/E1, D. No. 17-88/3, Narayanagiri Road, Bhoodhan Pochampally (V&amp;M), Yadadri Bhuvanagiri Dist, Telangana 508284.</p>` }),
}))

for (const p of products) {
  const g = groupOf(p.category), path = `/products/${p.slug}`
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }, { name: g, path: `/products?group=${slugify(g)}` }, { name: p.name, path }]
  const img = packImg(p)
  const specs = (p.specifications ?? []).filter(s => s.value && !/catalogue reference/i.test(s.label))
  const related = products.filter(x => x.id !== p.id && groupOf(x.category) === g).slice(0, 8)
  add({
    path, title: productTitle(p), description: productDescription(p), image: ogFor(p.slug), imageAlt: productAlt(p), type: 'product',
    ld: [productLd(p, [ogFor(p.slug), p.imageUrl || p.sheetImageUrl || '/images/branding/indus/indus-emblem-transparent.png', p.sheetImageUrl].filter((v, i, a) => v && a.indexOf(v) === i)), breadcrumbLd(crumbs)],
    html: page({
      bg: STAGE_BG, crumbs, eyebrow: `<li>${e(g)}</li><li>${e(p.code)}</li>`, h1: p.name, sub: p.formulation, intro: p.shortDescription, img, imgAlt: productAlt(p),
      cta: { href: waEnquiry(`Hello Indus Crop Care, I want details of ${p.name} (${p.code})${p.formulation ? ', ' + p.formulation : ''}.`, path), label: 'Enquire on WhatsApp' },
      body: `${p.description ? `<p>${e(p.description)}</p>` : ''}${specs.length ? `<h2>Specifications</h2><table>${specs.map(s => `<tr><th>${e(s.label)}</th><td>${e(s.value)}</td></tr>`).join('')}</table>` : ''}${p.features?.length ? `<h2>Features</h2><ul>${p.features.map(f => `<li>${e(f)}</li>`).join('')}</ul>` : ''}<h2>More ${e(g.toLowerCase())}</h2>${list(related.map(r => ({ name: `${r.name} (${r.code})`, path: `/products/${r.slug}`, note: r.formulation })))}<p><a href="/products?group=${slugify(g)}">All ${e(g)}</a> · <a href="/products">All products</a> · <a href="/seeds">INDAS seeds</a></p>`,
    }),
  })
}
for (const s of seeds) {
  const path = `/seeds/${s.slug}`
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Seeds', path: '/seeds' }, { name: s.category, path: `/seeds?crop=${slugify(s.category)}` }, { name: s.code, path }]
  const img = vegImg(s)
  const specs = Array.isArray(s.specifications) ? s.specifications : []
  const related = seeds.filter(x => x.id !== s.id && x.category === s.category).concat(seeds.filter(x => x.category !== s.category)).slice(0, 4)
  add({
    path, title: seedTitle(s), description: seedDescription(s), image: ogFor(s.slug), imageAlt: seedAlt(s), type: 'product',
    ld: [seedLd(s, [ogFor(s.slug), img, s.imageUrl].filter((v, i, a) => v && a.indexOf(v) === i)), breadcrumbLd(crumbs)],
    html: page({
      bg: heroBg(cropScene(s.category)), crumbs, eyebrow: `<li>INDAS ${e(s.code)}</li>${s.categoryTelugu ? `<li lang="te">${e(s.categoryTelugu)}</li>` : ''}`, h1: `${s.name} ${s.code}`, intro: s.shortDescription, img, imgAlt: seedAlt(s),
      cta: { href: waEnquiry(`Hello Indus Crop Care, I want details of INDAS ${s.code} ${s.name} seeds.`, path), label: 'Enquire on WhatsApp' },
      body: `${s.description ? `<p>${e(s.description)}</p>` : ''}${s.teluguDescription ? `<p lang="te">${e(s.teluguDescription)}</p>` : ''}${specs.length ? `<h2>Specifications</h2><table>${specs.map(x => `<tr><th>${e(x.label)}</th><td>${e(x.value)}</td></tr>`).join('')}</table>` : ''}<h2>More INDAS seeds</h2>${list(related.map(r => ({ name: `${r.name} ${r.code}`, path: `/seeds/${r.slug}` })))}<p><a href="/seeds">All seeds</a> · <a href="/products">Products</a></p>`,
    }),
  })
}

// home-hero-only preloads (stage photos, hero pack, intro film) must not load on other routes
const notHome = stripped.replace(/\s*<link rel="preload" as="image"[^>]*>/g, '').replace(/\s*<script>try\{if\(location\.pathname==='\/'[\s\S]*?<\/script>/, '')
const write = (file, r) => {
  const html = (r.path === '/' ? stripped : notHome).replace(/(<meta\s+name="viewport"[^>]*>)/, `$1${head(r)}`)
  const i = html.indexOf('<div id="root">') + '<div id="root">'.length
  const j = html.lastIndexOf('</div>', html.lastIndexOf('</body>'))
  const out = html.slice(0, i) + r.html + html.slice(j)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, out)
}
for (const r of routes) write(r.path === '/' ? resolve(dist, 'index.html') : resolve(dist, r.path.slice(1), 'index.html'), r)
write(resolve(dist, '404.html'), {
  path: '/404', title: 'Page Not Found | Indus Crop Care', description: 'This page could not be found on the Indus Crop Care website. Browse crop protection products, plant nutrition and INDAS F1 hybrid seeds.',
  image: ogFor('home'), imageAlt: PAGES['/'].alt, noindex: true,
  html: page({ h1: 'Page not found', intro: 'The link may be old or mistyped.', body: `<p><a href="/">Home</a> · <a href="/products">Products</a> · <a href="/seeds">Seeds</a> · <a href="/contact">Contact</a></p>` }),
})
console.log(`prerender: ${routes.length} routes + 404.html (${products.length} products, ${seeds.length} seeds) -> ${SITE}`)
void kindOf
