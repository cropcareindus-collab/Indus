import { Link } from 'react-router-dom'
import type { Seed } from '../../lib/data'
import { SafeImg, Arrow } from '../pages/kit'
import { vegOf } from './catalog'
import { tiltHandlers } from './ProductCard'

export const seedStr = (s: Seed, k: string) => (typeof s[k] === 'string' ? (s[k] as string) : undefined)
/** First Telugu name only ("దోసకాయ / కీరదోస" -> "దోసకాయ"). */
/** One spelling per crop on screen (the catalogue data mixes మిరప/మిరపకాయ, టమాట/టమోటా, బంతిపువ్వు/బంతి పువ్వు). */
const TE_CANON: Record<string, string> = { Chilli: 'మిరపకాయ', Tomato: 'టమోటా', Marigold: 'బంతి పువ్వు' }
export const teluguName = (s: Seed) => TE_CANON[s.category] ?? (s.categoryTelugu ?? '').split('/')[0].trim()

/** Seed variety card: leads with the real-look vegetable photo and the big Telugu crop name. */
export default function SeedCard({ s }: { s: Seed }) {
  const days = seedStr(s, 'daysToHarvest')
  const veg = vegOf(s.category)
  return (
    <Link to={`/seeds/${s.slug}`} {...tiltHandlers} className="pg-card pg-lift sp-tilt group flex h-full flex-col overflow-hidden p-2 sm:p-2.5">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-leaf-100">
        <SafeImg src={veg ?? s.imageUrl} fallback={s.imageUrl} alt={`${s.category} from INDAS ${s.code} hybrid seeds`} className="pg-zoom h-full w-full object-cover" />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,30,18,0)_45%,rgba(8,30,18,.82)_100%)]" />
        <span className="absolute left-2.5 top-2.5 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-bold tracking-wide text-leaf-800 shadow-sm backdrop-blur">INDAS F1</span>
        {days && <span className="absolute right-2.5 top-2.5 rounded-full bg-harvest-500 px-2.5 py-1 text-[11px] font-bold text-ink shadow-sm">{days.replace(/\s*Days?/i, ' d')}</span>}
        <span className="absolute inset-x-3 bottom-3 text-white">
          <span lang="te" className="pg-telugu block text-[26px] font-bold leading-[1.15] [text-shadow:0_2px_12px_rgba(0,0,0,.4)] sm:text-[32px]">{teluguName(s)}</span>
          <span className="block text-[12.5px] font-semibold text-white/85">{s.category}</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3 sm:px-2 sm:pb-2">
        <h3 className="font-display text-[20px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[22px]">{s.code}</h3>
        <p className="text-[13px] font-medium text-ink/60">{s.name}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-[13px] font-semibold text-leaf-700">
          See variety <Arrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
