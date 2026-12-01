import { Link } from 'react-router-dom'
import { groupOf, type Product } from '../../lib/data'
import { SafeImg, Arrow } from '../pages/kit'
import { GROUP_META, productImg } from './catalog'

export default function ProductCard({ p, eager = false }: { p: Product; eager?: boolean }) {
  const g = groupOf(p.category)
  const tint = GROUP_META[g]?.tint ?? '#1f6d42'
  return (
    <Link to={`/products/${p.slug}`} className="pg-card pg-lift group flex h-full flex-col overflow-hidden p-2.5 focus-visible:outline-offset-4">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-[#b4b6b5]">
        <SafeImg src={productImg(p)} fallback={p.sheetImageUrl} alt={`${p.name} ${p.formulation ?? ''} pack`} loading={eager ? 'eager' : 'lazy'}
          className="pg-zoom h-full w-full object-cover object-[center_45%]" />
        <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold tracking-wide text-ink/80 backdrop-blur">{p.code}</span>
      </div>
      <div className="flex flex-1 flex-col px-2 pb-2 pt-3.5">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: tint + '14', color: tint }}>
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: tint }} aria-hidden />{g}
        </span>
        <h3 className="mt-2.5 font-display text-[19px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{p.name}</h3>
        {p.formulation && <p className="mt-1 line-clamp-2 text-[13.5px] leading-snug text-ink/60">{p.formulation}</p>}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-[13px] font-semibold text-leaf-700">
          View details <Arrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
