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

export const groupFromSlug = (slug: string | null) => GROUP_ORDER.find(g => slugify(g) === slug) ?? null

export const productImg = (p: Product) => p.imageUrl || p.sheetImageUrl || '/images/branding/indus/indus-emblem-transparent.png'
