import { products, groupOf, type Product } from '../../lib/data'

export const GROUP_ORDER = [
  'Insecticides', 'Herbicides', 'Fungicides & Bactericides', 'Bio Stimulants & PGR',
  'Biofertilizers', 'Water-Soluble Fertilizers', 'Organic Fertilizers', 'Micronutrients',
] as const

export const slugify = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Short one-word mood per group, used for tints/ghost words (no product claims). */
export const GROUP_META: Record<string, { tint: string; word: string; short: string }> = {
  'Insecticides': { tint: '#1f6d42', word: 'PROTECT', short: 'Insecticides' },
  'Herbicides': { tint: '#6d452a', word: 'CLEAR', short: 'Herbicides' },
  'Fungicides & Bactericides': { tint: '#135634', word: 'SHIELD', short: 'Fungicides' },
  'Bio Stimulants & PGR': { tint: '#00a658', word: 'BIO', short: 'Bio Stimulants' },
  'Biofertilizers': { tint: '#2d764e', word: 'LIVING', short: 'Biofertilizers' },
  'Water-Soluble Fertilizers': { tint: '#0b3d27', word: 'FEED', short: 'WSF' },
  'Organic Fertilizers': { tint: '#875026', word: 'SOIL', short: 'Organic' },
  'Micronutrients': { tint: '#4a2f1b', word: 'NOURISH', short: 'Micronutrients' },
}

export const groupCounts = () => {
  const c: Record<string, number> = {}
  for (const p of products) { const g = groupOf(p.category); c[g] = (c[g] || 0) + 1 }
  return c
}

/** Accepts a slug (`water-soluble-fertilizers`) or a raw group name (`Water-Soluble Fertilizers`, used by home/footer links). */
export const groupFromSlug = (slug: string | null) => (slug ? allGroups().find(g => slugify(g) === slugify(slug)) : null) ?? null

/** The eight built-in groups, then any admin-made category (QA BUG-10) that has products, A-Z. */
export const allGroups = (): string[] => {
  const extra = [...new Set(products.map(p => groupOf(p.category)))].filter(g => !(GROUP_ORDER as readonly string[]).includes(g)).sort()
  return [...GROUP_ORDER, ...extra]
}
export const groupMeta = (g: string) => GROUP_META[g] ?? { tint: '#2f6b4f', word: 'GROW', short: g }

export const productImg = (p: Product) => p.imageUrl || p.sheetImageUrl || '/images/branding/indus/indus-emblem-transparent.png'

const optBase = (u?: string) => {
  const m = u?.match(/\/images\/indus-products\/(.+)\.png$/)
  return m ? `/media/opt/products/${m[1]}` : null
}
/** WebP packshot (300/600 wide) with the PNG as fallback. */
export const productPic = (p: Product, sizes = '(min-width: 1280px) 300px, (min-width: 768px) 30vw, 46vw') => {
  const png = productImg(p)
  const b = optBase(p.imageUrl)
  return b ? { src: `${b}-600.webp`, srcSet: `${b}-300.webp 300w, ${b}-600.webp 600w`, sizes, fallback: png } : { src: png, fallback: p.sheetImageUrl }
}
/** WebP card image (375 wide) with the PNG as fallback. */
export const cardPic = (p: Product) => {
  const b = /-card\.png$/.test(p.sheetImageUrl ?? '') ? optBase(p.sheetImageUrl) : null
  return b ? { src: `${b}.webp`, fallback: p.sheetImageUrl } : { src: p.sheetImageUrl, fallback: undefined }
}

/** Real-look vegetable photo per seed crop (v2 art direction). */
const VEG: Record<string, string> = {
  'bitter gourd': 'bitter-gourd', cucumber: 'cucumber', okra: 'okra', chilli: 'chilli', tomato: 'tomato', marigold: 'marigold',
}
export const vegOf = (crop: string) => {
  const k = VEG[crop.trim().toLowerCase()]
  return k ? `/media/v2/veg/${k}.webp` : undefined
}
/** Crop field scene (1600/800) for a seed crop, when one exists. */
export const cropScene = (crop: string) => {
  const k = ({ okra: 'okra', chilli: 'chilli', tomato: 'tomato' } as Record<string, string>)[crop.trim().toLowerCase()]
  return k ? `/media/v2/crops/${k}-1600.webp` : '/media/v2/crops/okra-1600.webp'
}
