// Shared SEO copy + JSON-LD builders. Used by the React pages (useSeo) AND the Node prerender
// (scripts/prerender.mjs), so the raw HTML that crawlers read matches what the app sets after mount.
export const SITE = 'https://www.induscropcare.in'
export const SITE_NAME = 'Indus Crop Care'
export const WA_NUMBER = '918886069143'
export const LOGO = `${SITE}/images/branding/indus/indus-logo.png`
export const STATES = ['Telangana', 'Andhra Pradesh', 'Karnataka', 'Maharashtra', 'Tamil Nadu']

export const abs = u => (/^https?:/.test(u) ? u : SITE + (u.startsWith('/') ? u : '/' + u))
export const pageUrl = path => SITE + (path === '/' ? '/' : path)

export const groupOf = c =>
  /insecticide/i.test(c) ? 'Insecticides'
  : /herbicide/i.test(c) ? 'Herbicides'
  : /fungicide|antibiotic/i.test(c) ? 'Fungicides & Bactericides'
  : /bio ?stimulant|growth regulator/i.test(c) ? 'Bio Stimulants & PGR'
  : /biofert/i.test(c) ? 'Biofertilizers'
  : /water-soluble/i.test(c) ? 'Water-Soluble Fertilizers'
  : /organic/i.test(c) ? 'Organic Fertilizers'
  : /nutrient/i.test(c) || !c?.trim() ? 'Micronutrients'
  : c.trim()

/** Singular buyer word for a product category ("Insecticide", "Water-Soluble Fertilizer"). */
export const kindOf = c =>
  /insecticide/i.test(c) ? 'Insecticide'
  : /herbicide/i.test(c) ? 'Herbicide'
  : /antibiotic/i.test(c) ? 'Bactericide'
  : /fungicide/i.test(c) ? 'Fungicide'
  : /growth regulator/i.test(c) ? 'Plant Growth Regulator'
  : /bio ?stimulant/i.test(c) ? 'Bio Stimulant'
  : /biofert/i.test(c) ? 'Biofertilizer'
  : /water-soluble/i.test(c) ? 'Water-Soluble Fertilizer'
  : /organic/i.test(c) ? 'Organic Fertilizer'
  : 'Micronutrient Fertilizer'

const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim()
const cutWords = (s, max) => {
  if (s.length <= max) return s
  const t = s.slice(0, max + 1)
  return t.slice(0, t.lastIndexOf(' ')).trim().replace(/[\s,;:\-–(/&]+$/, '').trim()
}
/** First candidate within [min,max]; else the first under max padded; else trimmed. */
const pickTitle = (cands, min = 50, max = 65) => {
  const ok = cands.filter(c => c.length <= max)
  return ok.find(c => c.length >= min) || ok[0] || cutWords(cands[cands.length - 1], max)
}
/** base sentence + extras appended while they fit, aiming for 140-155 chars. */
const fitDesc = (base, extras, min = 140, max = 155) => {
  let d = cutWords(clean(base), max)
  if (!/[.!?]$/.test(d)) d = cutWords(d, max - 1) + '.'
  for (const e of extras) {
    if (d.length >= min) break
    if ((d + ' ' + e).length <= max) d += ' ' + e
  }
  return d
}
const DESC_EXTRAS = ['ISO 9001:2015 certified.', 'Enquire on WhatsApp.', 'Since 2009.', 'Dealers welcome.', 'Hyderabad.', 'Ask us.']

export const productTitle = p => {
  const k = kindOf(p.category), f = clean(p.formulation)
  return pickTitle([
    `${p.name} ${f} ${k} | Indus Crop Care Hyderabad`,
    `${p.name} ${f} ${k} | Indus Crop Care`,
    `${p.name} ${f} | ${k} | Indus Crop Care`,
    `${p.name} ${f} | Indus Crop Care Hyderabad`,
    `${p.name} ${f} | Indus Crop Care`,
    `${p.name} ${k} (${p.code}) | Indus Crop Care Hyderabad`,
    `${p.name} ${k} (${p.code}) | Indus Crop Care`,
    `${p.name} ${k} | Indus Crop Care Hyderabad`,
    `${p.name} ${k} | Indus Crop Care`,
    `${p.name} ${cutWords(f, 30)} | Indus Crop Care`,
  ])
}
export const productDescription = p => {
  const f = clean(p.formulation)
  const k = /fertili|insecticid|herbicid|fungicid|stimulant|regulator|nutrient/i.test(f) ? '' : ' ' + kindOf(p.category).toLowerCase()
  const what = `${p.name} (${p.code}): ${f || p.category}${k} by Indus Crop Care, Hyderabad`
  const base = [`${what}, for farmers in Telangana, Andhra Pradesh and South India.`, `${what}, for farmers in Telangana and Andhra Pradesh.`, `${what}, for Telangana farmers.`, `${what}.`]
    .find(b => b.length <= 155) ?? `${p.name} (${p.code}) by Indus Crop Care, Hyderabad.`
  return fitDesc(base, ['Specifications and WhatsApp enquiry.', ...DESC_EXTRAS])
}
export const productAlt = p => `${p.name} ${clean(p.formulation)} Indus Crop Care pack`.replace(/\s+/g, ' ')

const seedWord = s => `${s.name.replace(/^F1 Hybrid /i, 'F1 Hybrid ')}`
export const seedTitle = s => pickTitle([
  `INDAS ${s.code} ${seedWord(s)} Seeds | Indus Crop Care Telangana`,
  `INDAS ${s.code} ${seedWord(s)} Seeds | Indus Crop Care`,
  `${seedWord(s)} Seeds ${s.code} | Indus Crop Care`,
])
export const seedDescription = s => {
  const te = s.categoryTelugu ? ` (${s.categoryTelugu})` : ''
  const lead = `INDAS ${s.code} ${s.name.toLowerCase().replace('f1 hybrid', 'F1 hybrid')}${te} seeds by Indus Crop Care, Hyderabad.`
  // real facts only: harvest days + season from the seed record
  const days = clean(s.daysToHarvest).replace(/\s*-\s*/g, '-').replace(/Days?/i, 'days')
  const season = clean(s.cropSeason)
  const facts = [days && `Harvest in ${days}`, season && `season ${season}`].filter(Boolean).join(', ')
  const cands = [facts && `${lead} ${facts}.`, lead].filter(Boolean)
  const base = cands.find(c => c.length <= 155) ?? lead
  return fitDesc(base, ['Telugu details.', 'Enquire on WhatsApp.', 'Dealers welcome.', 'Since 2009.'])
}
export const seedAlt = s => `${s.name} ${s.code} INDAS seeds by Indus Crop Care`

export const PAGES = {
  '/': {
    title: 'Indus Crop Care Hyderabad | Pesticides, Fertilizers & F1 Seeds',
    description: 'Indus Crop Care, Hyderabad: insecticides, herbicides, fungicides, fertilizers, micronutrients, bio products and INDAS F1 hybrid vegetable seeds since 2009.',
    alt: 'Indus Crop Care: crop protection, plant nutrition and INDAS F1 hybrid seeds',
  },
  '/products': {
    title: 'Pesticides, Fungicides & Fertilizers | Indus Crop Care Hyderabad',
    description: 'All 133 Indus Crop Care products: insecticides, herbicides, fungicides, water-soluble and organic fertilizers, micronutrients, bio stimulants. Hyderabad.',
    alt: 'Indus Crop Care products: crop protection and plant nutrition packs',
  },
  '/seeds': {
    title: 'INDAS F1 Hybrid Vegetable Seeds Telangana | Indus Crop Care',
    description: '17 INDAS F1 hybrid vegetable seeds by Indus Crop Care: bitter gourd, cucumber, okra, chilli, tomato and marigold, with Telugu details and harvest days.',
    alt: 'INDAS F1 hybrid vegetable seeds by Indus Crop Care',
  },
  '/about': {
    title: 'About Indus Crop Care: Hyderabad Agri-Input Company Since 2009',
    description: 'Indus Crop Care Pvt. Ltd., Hyderabad: ISO 9001:2015 certified agri-input company since 2009 for crop protection, plant nutrition, bio products and seeds.',
    alt: 'About Indus Crop Care, Hyderabad, since 2009',
  },
  '/gallery': {
    title: 'Field Trials, Farmer Meetings & Events | Indus Crop Care Gallery',
    description: 'Real photos of Indus Crop Care field trials, farmer meetings, seminars, dealer network and corporate events across Telangana and Andhra Pradesh.',
    alt: 'Indus Crop Care field trials and farmer meetings gallery',
  },
  '/contact': {
    title: 'Contact Indus Crop Care Hyderabad | WhatsApp +91 88860 69143',
    description: 'Contact Indus Crop Care: WhatsApp +91 88860 69143, phone 040-24110478, info@induscropcare.com. Corporate office at Peddaamberpet, ORR-Vijayawada Highway.',
    alt: 'Contact Indus Crop Care, Hyderabad',
  },
}
export const PAGE_OG = { '/': 'home', '/products': 'products', '/seeds': 'seeds', '/about': 'about', '/gallery': 'gallery', '/contact': 'contact' }
export const ogFor = key => `/og/${key}.jpg`

/* ---------- JSON-LD ---------- */
export const ORG_ID = `${SITE}/#org`
export const siteGraph = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization', '@id': ORG_ID,
      name: 'Indus Crop Care Pvt. Ltd.', legalName: 'Indus Crop Care Private Limited', alternateName: 'Indus Crop Care',
      url: SITE + '/', logo: { '@type': 'ImageObject', url: LOGO, width: 730, height: 330 }, image: LOGO,
      slogan: 'Science For Sustainability', foundingDate: '2009',
      email: 'info@induscropcare.com', telephone: '+91-40-24110478',
      parentOrganization: { '@type': 'Organization', name: 'Indus Crop Care Group' },
      address: { '@type': 'PostalAddress', streetAddress: 'Sy. No. 627/E1, D. No. 17-88/3, Narayanagiri Road, Bhoodhan Pochampally (V&M)', addressLocality: 'Yadadri Bhuvanagiri District', addressRegion: 'Telangana', postalCode: '508284', addressCountry: 'IN' },
      areaServed: STATES.map(n => ({ '@type': 'State', name: n })),
      knowsAbout: ['Crop protection', 'Insecticides', 'Herbicides', 'Fungicides', 'Plant growth regulators', 'Water-soluble fertilizers', 'Organic fertilizers', 'Micronutrients', 'Biofertilizers', 'Bio stimulants', 'F1 hybrid vegetable seeds'],
      contactPoint: [
        { '@type': 'ContactPoint', telephone: '+91-88860-69143', contactType: 'customer service', areaServed: 'IN', availableLanguage: ['English', 'Telugu'] },
        { '@type': 'ContactPoint', telephone: '+91-40-24110478', contactType: 'sales', areaServed: 'IN' },
      ],
    },
    {
      '@type': 'LocalBusiness', '@id': `${SITE}/#office`,
      name: 'Indus Crop Care Pvt. Ltd. (Corporate Office)', url: SITE + '/', image: LOGO, logo: LOGO,
      telephone: '+91-40-24110478', email: 'info@induscropcare.com',
      parentOrganization: { '@id': ORG_ID },
      address: { '@type': 'PostalAddress', streetAddress: 'Apple Avenues, Plot No. 50, Peddaamberpet, Near ORR-Vijayawada Highway, Beside Indian Oil Petrol Pump', addressLocality: 'Hyderabad', addressRegion: 'Telangana', postalCode: '501505', addressCountry: 'IN' },
      areaServed: STATES.map(n => ({ '@type': 'State', name: n })),
    },
    {
      '@type': 'WebSite', '@id': `${SITE}/#website`, url: SITE + '/', name: 'Indus Crop Care', inLanguage: 'en-IN',
      publisher: { '@id': ORG_ID },
    },
  ],
})

export const breadcrumbLd = items => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: pageUrl(it.path) })),
})

const SKIP_SPEC = /^(product name|primary category|application sector|manufacturer|official catalogue reference)$/i
export const productLd = (p, images) => ({
  '@context': 'https://schema.org', '@type': 'Product', '@id': `${SITE}/products/${p.slug}#product`,
  name: p.name, sku: p.code, mpn: p.code, url: `${SITE}/products/${p.slug}`,
  image: images.map(abs), description: clean(p.description || p.shortDescription || productDescription(p)),
  category: `${groupOf(p.category)} > ${p.category}`,
  brand: { '@type': 'Brand', name: 'Indus Crop Care' },
  manufacturer: { '@id': ORG_ID },
  ...(Array.isArray(p.specifications) && p.specifications.length
    ? { additionalProperty: p.specifications.filter(s => s.value && !SKIP_SPEC.test(s.label.trim())).map(s => ({ '@type': 'PropertyValue', name: s.label, value: s.value })) }
    : p.formulation ? { additionalProperty: [{ '@type': 'PropertyValue', name: 'Technical Composition', value: p.formulation }] } : {}),
})
export const seedLd = (s, images) => ({
  '@context': 'https://schema.org', '@type': 'Product', '@id': `${SITE}/seeds/${s.slug}#product`,
  name: `INDAS ${s.code} ${s.name}`, sku: s.code, mpn: s.code, url: `${SITE}/seeds/${s.slug}`,
  ...(s.categoryTelugu ? { alternateName: `${s.categoryTelugu} ${s.code}` } : {}),
  image: images.map(abs), description: clean(s.description || s.shortDescription),
  category: `Vegetable seeds > ${s.category}`,
  brand: { '@type': 'Brand', name: 'INDAS' },
  manufacturer: { '@id': ORG_ID },
  ...(Array.isArray(s.specifications) && s.specifications.length
    ? { additionalProperty: s.specifications.filter(x => x.value).map(x => ({ '@type': 'PropertyValue', name: x.label, value: x.value })) } : {}),
})
export const itemListLd = (name, items) => ({
  '@context': 'https://schema.org', '@type': 'ItemList', name, numberOfItems: items.length,
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: pageUrl(it.path) })),
})

/** JSON for a <script type="application/ld+json">, escaped so it can never close the tag. */
export const ldJson = obj => JSON.stringify(obj)
  .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
  .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')

/** WhatsApp enquiry: the page URL goes LAST on its own line so WhatsApp builds the link preview from it. */
export const waEnquiry = (text, path = '/') => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`${text}\n${pageUrl(path)}`)}`
export const waShare = (text, path) => `https://wa.me/?text=${encodeURIComponent(`${text}\n${pageUrl(path)}`)}`
