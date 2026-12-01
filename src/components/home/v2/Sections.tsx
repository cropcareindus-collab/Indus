import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { seeds, products } from '../../../lib/data'
import { ArrowIcon, Reveal } from '../../ui'
import { useVisible, useCount, prefersReduced, pad2 } from '../hooks'
import { MAP } from './mapData'

/* ---------- INDAS seeds: real vegetable squares, Telugu name big, codes as chips ---------- */
const VEG = [
  { key: 'chilli', cat: 'Chilli', te: 'మిరప' },
  { key: 'tomato', cat: 'Tomato', te: 'టమాట' },
  { key: 'okra', cat: 'Okra', te: 'బెండ' },
  { key: 'bitter-gourd', cat: 'Bitter Gourd', te: 'కాకర' },
  { key: 'cucumber', cat: 'Cucumber', te: 'దోసకాయ' },
  { key: 'marigold', cat: 'Marigold', te: 'బంతి' },
]
export function SeedsV2() {
  const sc = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const drag = useRef<{ x: number; l: number; moved: boolean } | null>(null)
  const step = () => { const c = sc.current?.querySelector<HTMLElement>('[data-card]'); return c ? c.offsetWidth + 20 : 320 }
  const [ends, setEnds] = useState([true, false])
  useEffect(() => {
    const el = sc.current; if (!el) return
    const on = () => { const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2; setI(end ? VEG.length - 1 : Math.max(0, Math.min(VEG.length - 1, Math.round(el.scrollLeft / step())))); setEnds([el.scrollLeft <= 2, end]) }
    on(); el.addEventListener('scroll', on, { passive: true }); return () => el.removeEventListener('scroll', on)
  }, [])
  const go = (d: number) => sc.current?.scrollBy({ left: d * step(), behavior: prefersReduced() ? 'auto' : 'smooth' })
  return (
    <section aria-labelledby="seeds-h" className="relative overflow-hidden bg-[radial-gradient(120%_80%_at_80%_0%,#fff4cc_0%,#fbfaf6_45%)] py-20 sm:py-28">
      <div className="container-site flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-[13px] font-bold uppercase tracking-[.22em] text-leaf-700">INDAS F1 hybrid seeds <span lang="te" className="font-telugu normal-case tracking-normal">· విత్తనాలు</span></p>
          <h2 id="seeds-h" className="mt-3 font-display text-[clamp(2.4rem,5.4vw,4.6rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-balance">Seeds that <span className="text-leaf-700">grow</span> the season.</h2>
          <p className="mt-3 text-[17px] leading-[1.6] text-ink/70">{seeds.length} hybrids across six crops.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-display text-lg font-extrabold tabular-nums">{pad2(i + 1)} <span className="text-ink/45">/ {pad2(VEG.length)}</span></span>
          <button type="button" aria-label="Previous crop" onClick={() => go(-1)} disabled={ends[0]} className="grid size-12 transition-opacity disabled:opacity-40 place-items-center rounded-full border border-black/10 bg-white shadow-sm"><ArrowIcon className="size-4 rotate-180" /></button>
          <button type="button" aria-label="Next crop" onClick={() => go(1)} disabled={ends[1]} className="grid size-12 transition-opacity disabled:opacity-40 place-items-center rounded-full bg-ink text-white"><ArrowIcon className="size-4" /></button>
          <Link to="/seeds" className="hidden h-12 items-center rounded-full bg-leaf-700 px-5 text-sm font-bold text-white sm:inline-flex">All seeds</Link>
        </div>
      </div>
      <div ref={sc} role="region" aria-label="INDAS seed crops" tabIndex={0}
        className="no-scrollbar mt-10 flex cursor-grab snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-6 active:cursor-grabbing sm:scroll-px-8 sm:px-8 xl:scroll-px-[max(2rem,calc((100vw-1320px)/2+2rem))] xl:px-[max(2rem,calc((100vw-1320px)/2+2rem))]"
        onPointerDown={e => { if (e.pointerType !== 'mouse' || !sc.current) return; drag.current = { x: e.clientX, l: sc.current.scrollLeft, moved: false }; sc.current.style.scrollSnapType = 'none' }}
        onPointerMove={e => { const d = drag.current; if (!d || !sc.current) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) d.moved = true; sc.current.scrollLeft = d.l - dx }}
        onPointerUp={() => { if (!sc.current) return; sc.current.style.scrollSnapType = ''; setTimeout(() => { if (drag.current) drag.current = null }, 0) }}
        onPointerLeave={() => { if (sc.current) sc.current.style.scrollSnapType = ''; drag.current = null }}
        onClickCapture={e => { if (drag.current?.moved) { e.preventDefault(); e.stopPropagation() } }}>
        {VEG.map((v, k) => {
          const list = seeds.filter(s => s.category === v.cat)
          return (
            <article key={v.key} data-card className="group w-[78vw] max-w-[340px] shrink-0 snap-start sm:w-[340px]">
              <div className="relative overflow-hidden rounded-[24px] shadow-[0_30px_60px_-30px_rgba(12,26,18,.55)]" style={{ aspectRatio: '1/1.08' }}>
                <img src={`/media/v2/veg/${v.key}.webp`} alt={`${v.cat} grown in the field`} loading="lazy" width={480} height={480} draggable={false} className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-[1.06]" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold tabular-nums text-ink backdrop-blur">{pad2(k + 1)}</span>
                <span className="absolute right-4 top-4 rounded-full bg-harvest-500 px-3 py-1 text-xs font-extrabold text-ink">{list.length} {list.length === 1 ? 'variety' : 'varieties'}</span>
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p lang="te" className="font-telugu text-[2.6rem] font-bold leading-none drop-shadow">{v.te}</p>
                  <p className="mt-2 font-display text-lg font-extrabold">F1 Hybrid {v.cat}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {list.map(s => <Link key={s.slug} to={`/seeds/${s.slug}`} draggable={false} className="inline-flex h-11 items-center rounded-full border border-black/10 bg-white px-4 text-sm font-bold text-ink shadow-sm transition-colors hover:border-leaf-600 hover:bg-leaf-50">{s.code}</Link>)}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

/* ---------- Numbers: cinematic band over the aerial field ---------- */
function Num({ to, run, suffix = '' }: { to: number; run: boolean; suffix?: string }) {
  const v = useCount(to, run, 1600)
  return <>{v}{suffix}</>
}
export function NumbersV2() {
  const [ref, vis] = useVisible<HTMLDivElement>(0.3)
  const stats: { v: React.ReactNode; l: string; te: string }[] = [
    { v: 2009, l: 'Serving farmers since', te: 'నుండి' },
    { v: <Num to={products.length} run={vis} />, l: 'Products', te: 'ఉత్పత్తులు' },
    { v: <Num to={seeds.length} run={vis} />, l: 'INDAS F1 hybrids', te: 'హైబ్రిడ్ విత్తనాలు' },
    { v: <Num to={5} run={vis} />, l: 'States served', te: 'రాష్ట్రాలు' },
  ]
  return (
    <section aria-label="Indus in numbers" className="relative overflow-hidden bg-[#06120a] text-white">
      <video src="/video/v2-hero-540.mp4" poster="/media/v2/aerial-field-900.webp" autoPlay={!prefersReduced()} muted loop playsInline preload="none" aria-hidden
        className="absolute inset-0 size-full scale-110 object-cover opacity-70 blur-[6px]" />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,18,10,.75),rgba(6,18,10,.55)_50%,rgba(6,18,10,.85))]" />
      <div ref={ref} className="container-site relative py-16 sm:py-24">
        <p className="text-center text-[13px] font-bold uppercase tracking-[.22em] text-harvest-500">Indus in numbers</p>
        <ul className="mt-10 flex flex-wrap justify-center gap-y-10">
          {stats.map((s, k) => (
            <li key={k} className="w-1/2 px-3 text-center lg:w-1/4">
              <Reveal delay={k * 90}>
                <p className="font-display text-[clamp(2.3rem,13.5vw,3.4rem)] sm:text-[clamp(3.4rem,8vw,6.6rem)] font-extrabold leading-none tracking-[-0.05em] text-transparent [-webkit-text-stroke:1.6px_rgba(255,255,255,.9)] tabular-nums">
                  {s.v}
                </p>
                <p className="mx-auto mt-3 h-[3px] w-10 rounded-full bg-harvest-500" aria-hidden />
                <p className="mt-3 text-[15px] font-bold text-white">{s.l}</p>
                <p lang="te" className="font-telugu text-sm text-white/65">{s.te}</p>
              </Reveal>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-12 flex w-max max-w-full items-center gap-3 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-[15px] font-semibold backdrop-blur-md">
          <span className="rounded-full bg-harvest-500 px-3 py-1 text-[13px] font-extrabold text-ink">ISO 9001:2015</span>
          Certified quality, part of Indus Crop Care Group
        </p>
      </div>
    </section>
  )
}

/* ---------- Distribution: South-India map with routes from the Hyderabad HQ ---------- */
const STATES = [{ name: 'Telangana' }, { name: 'Andhra Pradesh' }, { name: 'Karnataka' }, { name: 'Maharashtra' }, { name: 'Tamil Nadu' }]
const SHIFT: Record<string, [number, number]> = { Telangana: [0, -42], 'Andhra Pradesh': [125, 18], Karnataka: [-10, 0], Maharashtra: [0, 0], 'Tamil Nadu': [-10, 30] }
const DEALERS = [
  { id: 'indus-dealer-counter-consultation', cap: 'Advisory at the dealer counter', crop: .86, rot: -4 },
  { id: 'indus-dealer-thimmapuram-store', cap: 'Retail partner, Thimma Puram', crop: .7, rot: 3 },
  { id: 'indus-dealer-warehouse-stock', cap: 'Dealer stock, ready for the season', crop: 1, rot: -2 },
  { id: 'indus-dealer-transport-logistics', cap: 'Last-mile delivery to villages', crop: 1, rot: 4 },
]
export function Distribution() {
  const [ref, vis] = useVisible<HTMLDivElement>(0.25)
  const hq = MAP.pts.hq
  const routes = (['ap', 'ka', 'mh', 'tn'] as const).map(k => {
    const [x, y] = MAP.pts[k]; const mx = (hq[0] + x) / 2, my = (hq[1] + y) / 2
    const dx = x - hq[0], dy = y - hq[1]; const cx = mx - dy * .25, cy = my + dx * .25
    return { k, d: `M${hq[0]} ${hq[1]} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x} ${y}`, x, y }
  })
  return (
    <section aria-labelledby="dist-h" className="relative overflow-hidden bg-[linear-gradient(180deg,#f2faf5,#fbfaf6)] py-20 sm:py-28">
      <div className="container-site grid items-center gap-10 lg:grid-cols-[1fr_1fr]">
        <div ref={ref} className="relative mx-auto w-full max-w-[560px]">
          <svg viewBox={`0 0 ${MAP.W} ${MAP.H}`} style={{ WebkitMaskImage: 'linear-gradient(180deg,transparent 0%,#000 16%)', maskImage: 'linear-gradient(180deg,transparent 0%,#000 16%)' }} className="h-auto w-full" role="img" aria-label="Map of South India showing Indus distribution in Telangana, Andhra Pradesh, Karnataka, Maharashtra and Tamil Nadu, with the head office in Hyderabad">
            <defs>
              <linearGradient id="dm-act" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2d9a5f" /><stop offset="1" stopColor="#135634" /></linearGradient>
              <linearGradient id="dm-ts" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7c934" /><stop offset="1" stopColor="#d99a00" /></linearGradient>
              <filter id="dm-sh" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="8" stdDeviation="9" floodColor="#0b3d27" floodOpacity=".25" /></filter>
            </defs>
            <g fill="#dfe9e2" stroke="#fff" strokeWidth="1.2">{Object.entries(MAP.ctx).map(([n, d]) => <path key={n} d={d} />)}</g>
            <g filter="url(#dm-sh)" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round">
              {Object.entries(MAP.active).map(([n, d]) => <path key={n} d={d} fill={n === 'Telangana' ? 'url(#dm-ts)' : 'url(#dm-act)'} />)}
            </g>
            {routes.map((r, k) => (
              <g key={r.k}>
                <path d={r.d} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 9"
                  style={{ strokeDashoffset: vis ? 0 : 400, transition: `stroke-dashoffset 2.2s ${k * .25}s cubic-bezier(.2,.8,.2,1)` }} className={vis && !prefersReduced() ? 'icc-route' : undefined} />
                <circle cx={r.x} cy={r.y} r="6" fill="#fff" stroke="#135634" strokeWidth="3" />
              </g>
            ))}
            {STATES.map(s => {
              const c = MAP.c[s.name as keyof typeof MAP.c]; const x = c[0] + SHIFT[s.name][0], y = c[1] + SHIFT[s.name][1]
              return <text key={s.name} x={x} y={y} textAnchor="middle" className="font-display" fontSize="17" fontWeight="800" fill={s.name === 'Telangana' || s.name === 'Andhra Pradesh' ? '#0b3d27' : '#fff'} stroke={s.name === 'Andhra Pradesh' ? '#f2faf5' : 'none'} strokeWidth="4" style={{ paintOrder: 'stroke' }}>{s.name}</text>
            })}
            <g transform={`translate(${hq[0]} ${hq[1]})`}>
              <circle r="10" fill="#f2b705" opacity=".5" className={prefersReduced() ? undefined : 'icc-pulse'} />
              <circle r="8" fill="#0c1a12" stroke="#fff" strokeWidth="3" />
              <g transform="translate(14 -16)">
                <rect x="0" y="-16" width="118" height="28" rx="14" fill="#0c1a12" />
                <text x="59" y="3" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">Hyderabad HQ</text>
              </g>
            </g>
          </svg>
          <style>{`.icc-route{animation:icc-route 1.6s linear 2.4s infinite}@keyframes icc-route{to{stroke-dashoffset:-22}}.icc-pulse{transform-box:fill-box;transform-origin:center;animation:icc-pulse 2s ease-out infinite}@keyframes icc-pulse{0%{transform:scale(1);opacity:.6}100%{transform:scale(3.2);opacity:0}}`}</style>
        </div>

        <div>
          <p className="text-[13px] font-bold uppercase tracking-[.22em] text-leaf-700">Distribution <span lang="te" className="font-telugu normal-case tracking-normal">· పంపిణీ</span></p>
          <h2 id="dist-h" className="mt-3 font-display text-[clamp(2.4rem,5vw,4.4rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-balance">From Hyderabad to <span className="text-leaf-700">five states.</span></h2>
          <p className="mt-4 max-w-[46ch] text-[17px] leading-[1.6] text-ink/70">Telangana, Andhra Pradesh, Karnataka, Maharashtra and Tamil Nadu, through our dealer network.</p>
          <ul className="mt-8 grid grid-cols-2 gap-4 sm:gap-6">
            {DEALERS.map((d, k) => (
              <li key={d.id}>
                <Reveal delay={k * 100}>
                  <figure className="rounded-[24px] bg-white p-2 pb-3 shadow-[0_24px_50px_-28px_rgba(12,26,18,.55)] ring-1 ring-black/[.05] transition-transform duration-500 hover:rotate-0 hover:-translate-y-1" style={{ transform: `rotate(${d.rot}deg)` }}>
                    <div className="relative overflow-hidden rounded-[18px] bg-leaf-50" style={{ aspectRatio: '4/3.4' }}>
                      <img src={`/media/opt/gallery/${d.id}-800.webp`} alt={d.cap} loading="lazy" decoding="async" className="absolute left-0 top-0 w-full object-cover" style={{ height: `${100 / d.crop}%`, objectPosition: d.crop < 1 ? '50% 0%' : '50% 45%' }} />
                    </div>
                    <figcaption className="px-1 pt-2.5 text-[13px] font-semibold leading-snug text-ink/80">{d.cap}</figcaption>
                  </figure>
                </Reveal>
              </li>
            ))}
          </ul>
          <Link to="/contact" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-bold text-white">Become a dealer <ArrowIcon /></Link>
        </div>
      </div>
    </section>
  )
}
