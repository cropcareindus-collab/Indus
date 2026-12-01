import { Link } from 'react-router-dom'
import { products, groupOf, type Product } from '../../../lib/data'
import { cn } from '../../ui'

/** A product cut-out shown as honest UI: a warm-white studio card (infinity-cove gradient,
 *  soft contact shadow, faint floor reflection) floating over the scene. Never a fake object in a photo. */
export function PackCard({ src, alt, name, to, w = 150, className }: { src: string; alt: string; name?: string; to?: string; w?: number; className?: string }) {
  const h = Math.round(w * 1.3)
  const inner = (
    <span className={cn('group/pk relative block overflow-hidden rounded-[24px] border border-white/70 shadow-[0_24px_48px_-24px_rgba(0,0,0,.55),0_2px_6px_rgba(0,0,0,.12)] transition-transform duration-[400ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover/lk:-translate-y-1', className)}
      style={{ width: w, height: h, background: 'radial-gradient(120% 75% at 50% 18%, #ffffff 0%, #f6f2ea 55%, #e9e2d5 100%)' }}>
      {/* cove floor line */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[34%] bg-[linear-gradient(180deg,rgba(233,226,213,0)_0%,rgba(222,213,198,.55)_100%)]" />
      {/* contact shadow */}
      <span aria-hidden className="absolute left-1/2 -translate-x-1/2 rounded-[50%] bg-black/30 blur-[6px]" style={{ bottom: h * .2 - 4, width: w * .5, height: 10 }} />
      {/* pack */}
      <img src={src} alt={alt} loading="lazy" decoding="async" draggable={false}
        className="absolute left-1/2 -translate-x-1/2 object-contain" style={{ bottom: h * .2, width: w * .7, height: h * .62, objectPosition: '50% 100%' }} />
      {/* faint floor reflection (6 %) */}
      <img src={src} alt="" aria-hidden loading="lazy" decoding="async" draggable={false}
        className="absolute left-1/2 object-contain opacity-[.06]" style={{ top: h * .8, width: w * .7, height: h * .62, objectPosition: '50% 100%', transform: 'translateX(-50%) scaleY(-1)', transformOrigin: 'top', WebkitMaskImage: 'linear-gradient(180deg,#000,transparent 30%)', maskImage: 'linear-gradient(180deg,#000,transparent 30%)' }} />
      {name && <span className="absolute inset-x-2 bottom-2.5 line-clamp-1 text-center text-[11px] font-bold uppercase tracking-[.06em] text-ink/70">{name}</span>}
    </span>
  )
  return to ? <Link to={to} aria-label={alt} className="group/lk block rounded-[24px]">{inner}</Link> : inner
}

/** First `n` products of the given groups that have a clean cut-out (featured first). */
export function pickCutouts(groups: string[], map: Record<string, string>, n = 3): Product[] {
  const out: Product[] = []
  for (let r = 0; out.length < n && r < 6; r++) {
    for (const g of groups) {
      const list = products.filter(p => groupOf(p.category) === g && map[p.slug]).sort((a, b) => Number(!!(b as { isFeatured?: boolean }).isFeatured) - Number(!!(a as { isFeatured?: boolean }).isFeatured))
      const p = list[r]
      if (p && !out.includes(p) && out.length < n) out.push(p)
    }
  }
  return out
}
