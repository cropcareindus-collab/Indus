import productsRaw from '../data/products.json'
import seedsRaw from '../data/seeds.json'
import galleryRaw from '../data/gallery.json'
import settingsRaw from '../data/site-settings.json'

export type Spec = { label: string; value: string }
export type Product = {
  id: string; name: string; code: string; slug: string; category: string; categoryTelugu?: string
  broadGroup?: string; formulation?: string; shortDescription?: string; description?: string
  features?: string[]; specifications?: Spec[]; imageUrl?: string; sheetImageUrl?: string
  isPublished?: boolean; isFeatured?: boolean; sortOrder?: number
}
export type Seed = {
  id: string; name: string; code: string; slug: string; category: string; categoryTelugu?: string
  shortDescription?: string; description?: string; teluguDescription?: string; imageUrl?: string
  [k: string]: unknown
}
export type GalleryItem = { id: string; title: string; description?: string; category: string; imageUrl: string; altText?: string; caption?: string }

export const products = (productsRaw as Product[]).filter(p => p.isPublished !== false)
export const seeds = seedsRaw as Seed[]
export const gallery = galleryRaw as GalleryItem[]
export const site = (settingsRaw as any).general as Record<string, any>

/** Real customer-facing groups (merged spellings). */
export const groupOf = (c: string) =>
  /insecticide/i.test(c) ? 'Insecticides'
  : /herbicide/i.test(c) ? 'Herbicides'
  : /fungicide|antibiotic/i.test(c) ? 'Fungicides & Bactericides'
  : /bio ?stimulant|growth regulator/i.test(c) ? 'Bio Stimulants & PGR'
  : /biofert/i.test(c) ? 'Biofertilizers'
  : /water-soluble/i.test(c) ? 'Water-Soluble Fertilizers'
  : /organic/i.test(c) ? 'Organic Fertilizers'
  : 'Micronutrients'

export const waLink = (text: string) =>
  `https://wa.me/918886069143?text=${encodeURIComponent(text)}`
