import { useEffect, useRef, useState } from 'react'

export const prefersReduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** True once the element is within `margin` of the viewport (for lazy GSAP / media init). */
export function useNear<T extends HTMLElement>(margin = '600px') {
  const ref = useRef<T>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    if (typeof IntersectionObserver === 'undefined') { setNear(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: margin })
    io.observe(el); return () => io.disconnect()
  }, [margin])
  return [ref, near] as const
}

/** True while the element is on screen (pauses auto-advance when off screen). */
export function useVisible<T extends HTMLElement>(threshold = 0.15) {
  const ref = useRef<T>(null)
  const [vis, setVis] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setVis(e.isIntersecting), { threshold })
    io.observe(el); return () => io.disconnect()
  }, [threshold])
  return [ref, vis] as const
}

/** Cut-outs that came out broken at 2x zoom (holes, cropped, empty) on 1 Dec 16:05; packshot is used instead. */
const BAD_CUTOUTS = new Set(["indus-sulfire", "indus-groful-prom", "indus-insta", "indus-fermaxx", "indus-bhuvija", "indus-zinc-12", "indus-hiker", "indus-13-00-45", "indus-19-19-19", "indus-12-61-0", "indus-calcium-nitrate", "indus-i-cure-sp", "indus-soil-heal", "indus-rana", "indus-vijetha", "indus-metristar-metribuzin-70-wp-wg", "indus-aceda-gold-acephate-50-imidacloprid-1-8-sp"])

/** Cut-out manifest written by the ASSETS agent: public/media/cutouts/manifest.json. Accepts several shapes. */
let cutCache: Promise<Record<string, string>> | null = null
export function loadCutouts(): Promise<Record<string, string>> {
  if (!cutCache) {
    cutCache = fetch('/media/cutouts/manifest.json')
      .then(r => (r.ok && (r.headers.get('content-type') || '').includes('json') ? r.json() : {}))
      .then((m: unknown) => {
        const out: Record<string, string> = {}
        const add = (slug: string, file?: string) => {
          if (!slug) return
          const f = file && /\.(png|webp)$/i.test(file) ? file : `${slug.replace(/\.(png|webp)$/i, '')}.webp`
          out[slug.replace(/\.(png|webp)$/i, '')] = f.startsWith('/') ? f : `/media/cutouts/${f}`
        }
        const walk = (v: unknown) => {
          if (Array.isArray(v)) v.forEach(it => {
            if (typeof it === 'string') add(it.replace(/^.*\//, '').replace(/\.(png|webp)$/i, ''), /\.(png|webp)$/i.test(it) ? it.replace(/^.*\//, '') : undefined)
            else if (it && typeof it === 'object') {
              const o = it as Record<string, string>
              const file = o.file || o.src || o.path || o.url || o.cutout
              add(o.slug || o.id || (file ? file.replace(/^.*\//, '').replace(/\.(png|webp)$/i, '') : ''), file ? (file.startsWith('/') ? file : file.replace(/^.*\//, '')) : undefined)
            }
          })
          else if (v && typeof v === 'object') {
            const o = v as Record<string, unknown>
            if (Array.isArray(o.files)) walk(o.files)
            else if (Array.isArray(o.cutouts)) walk(o.cutouts)
            else if (Array.isArray(o.items)) walk(o.items)
            else Object.entries(o).forEach(([k, val]) => { if (typeof val === 'string') add(k, val.startsWith('/') ? val : val.replace(/^.*\//, '')) })
          }
        }
        walk(m)
        BAD_CUTOUTS.forEach(b => { delete out[b] })
        return out
      })
      .catch(() => ({}))
  }
  return cutCache
}
let cutResolved: Record<string, string> | null = null
/** Map slug -> cut-out url. `ready` is false until the manifest answered (avoid loading the heavy packshot first). */
export function useCutoutsState() {
  const [m, setM] = useState<Record<string, string> | null>(cutResolved)
  useEffect(() => {
    let on = true
    loadCutouts().then(x => { cutResolved = x; if (on) setM(x) })
    const t = setTimeout(() => { if (on) setM(v => v ?? {}) }, 1500)
    return () => { on = false; clearTimeout(t) }
  }, [])
  return { map: m ?? {}, ready: m !== null }
}
export function useCutouts() { return useCutoutsState().map }

/** Count up from 0 to `to` once `run` is true. */
export function useCount(to: number, run: boolean, ms = 1400) {
  const [v, setV] = useState(prefersReduced() ? to : 0)
  useEffect(() => {
    if (!run || prefersReduced()) { if (run) setV(to); return }
    let raf = 0; const t0 = performance.now()
    const step = (t: number) => { const k = Math.min(1, (t - t0) / ms); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(step) }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); setV(to) }
  }, [to, run, ms])
  return v
}

export const pad2 = (n: number) => String(n).padStart(2, '0')

/** Phones (<=767 px), Save-Data or a 2g/3g connection: decorative background videos stay on their poster still. */
export function liteMedia() {
  try {
    if (matchMedia('(max-width: 767px)').matches) return true
    const c = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    return !!c && (!!c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || ''))
  } catch { return false }
}

/** Decorative background video: no download until it is about to enter the viewport, plays only while on screen,
 *  never loads at all on phones / Save-Data / slow connections (the poster still is shown instead). */
export function useLazyVideo(src: string) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current; if (!v || prefersReduced() || liteMedia() || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!v.getAttribute('src')) v.src = src; v.play().catch(() => {}) } else if (!v.paused) v.pause()
    }, { rootMargin: '25% 0px 25% 0px' })
    io.observe(v); return () => io.disconnect()
  }, [src])
  return ref
}
