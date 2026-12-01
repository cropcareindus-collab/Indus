import { Link } from 'react-router-dom'
import type { Seed } from '../../lib/data'
import { SafeImg, Arrow } from '../pages/kit'

export const seedStr = (s: Seed, k: string) => (typeof s[k] === 'string' ? (s[k] as string) : undefined)

export default function SeedCard({ s }: { s: Seed }) {
  const days = seedStr(s, 'daysToHarvest')
  return (
    <Link to={`/seeds/${s.slug}`} className="pg-card pg-lift group flex h-full flex-col overflow-hidden p-2.5">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-leaf-100">
        <SafeImg src={s.imageUrl} fallback={seedStr(s, 'sheetImageUrl')} alt={`${s.name} ${s.code} fruits`} className="pg-zoom h-full w-full object-cover object-top" />
        <span className="absolute left-2.5 top-2.5 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-bold tracking-wide text-leaf-800 backdrop-blur">INDAS F1</span>
        {days && <span className="absolute bottom-2.5 right-2.5 rounded-full bg-leaf-900/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">Harvest {days.replace(' Days', ' d')}</span>}
      </div>
      <div className="flex flex-1 flex-col px-2 pb-2 pt-3.5">
        <p className="pg-telugu text-[15px] font-semibold leading-snug text-soil-700">{s.categoryTelugu}</p>
        <h3 className="mt-1 font-display text-[21px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{s.code}</h3>
        <p className="text-[13.5px] font-medium text-ink/60">{s.name}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-[13px] font-semibold text-leaf-700">
          See variety <Arrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
