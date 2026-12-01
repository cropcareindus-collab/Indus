import { Link } from 'react-router-dom'
import { groupOf, type Product } from '../../lib/data'
import { Arrow } from '../pages/kit'
import { GROUP_META } from './catalog'
import { StudioPack, useCutoutsState } from './StudioPack'

/** Pointer tilt for cards (mouse only; static on touch and reduced motion). */
export const tiltHandlers = {
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5
    e.currentTarget.style.setProperty('--ry', `${x * 8}deg`); e.currentTarget.style.setProperty('--rx', `${-y * 8}deg`)
  },
  onPointerLeave: (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty('--ry', '0deg'); e.currentTarget.style.setProperty('--rx', '0deg') },
}

export default function ProductCard({ p, eager = false }: { p: Product; eager?: boolean }) {
  const g = groupOf(p.category)
  const tint = GROUP_META[g]?.tint ?? '#1f6d42'
  const { map, ready } = useCutoutsState()
  return (
    <Link to={`/products/${p.slug}`} {...tiltHandlers}
      className="pg-card pg-lift sp-tilt group flex h-full flex-col overflow-hidden p-2 focus-visible:outline-offset-4 sm:p-2.5">
      <StudioPack p={p} cut={map[p.slug]} ready={ready} eager={eager}>
        <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold tracking-wide text-ink/80 shadow-sm backdrop-blur">{p.code}</span>
      </StudioPack>
      <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3 sm:px-2 sm:pb-2 sm:pt-3.5">
        <span className="inline-flex w-fit max-w-full items-center gap-1.5 truncate rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: tint + '14', color: tint }}>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: tint }} aria-hidden /><span className="truncate">{GROUP_META[g]?.short ?? g}</span>
        </span>
        <h3 className="mt-2.5 font-display text-[17px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[19px]">{p.name}</h3>
        {p.formulation && <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-ink/60 sm:text-[13.5px]">{p.formulation}</p>}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-[13px] font-semibold text-leaf-700">
          View details <Arrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
