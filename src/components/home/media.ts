import { gallery, type GalleryItem } from '../../lib/data'

/** Optimised gallery copy from the ASSETS agent (falls back to the original jpg via <Img fallback>). */
export const opt = (url: string, w: 800 | 1600 = 800) => {
  const m = url.match(/\/images\/gallery\/(.+)\.jpe?g$/i)
  return m ? `/media/opt/gallery/${m[1]}-${w}.webp` : url
}
export const byCat = (c: string): GalleryItem[] => gallery.filter(g => g.category === c && (g as { isPublished?: boolean }).isPublished !== false)
export const gimg = (id: string) => gallery.find(g => g.id === id)
export const seedSheet = (u?: unknown) => String(u ?? '').replace(/\.jpg$/, '-sheet.jpg')
/** Optimised product images from the ASSETS agent (PNG stays as fallback). */
export const pimg = (slug: string, kind: '300' | '600' | 'card') => `/media/opt/products/${slug}-${kind}.webp`
