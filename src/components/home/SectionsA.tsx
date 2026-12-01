import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { products, seeds, groupOf } from '../../lib/data'
import { SectionHeading, Img, Reveal, Button, ArrowIcon, cn } from '../ui'
import { useVisible, useCount, useCutouts, prefersReduced, pad2 } from './hooks'
import { opt, gimg, pimg } from './media'

const GROUPS = ['Insecticides', 'Herbicides', 'Fungicides & Bactericides', 'Micronutrients', 'Water-Soluble Fertilizers', 'Organic Fertilizers', 'Biofertilizers', 'Bio Stimulants & PGR']
const countOf = (g: string) => products.filter(p => groupOf(p.category) === g).length

/* 2. Marquee of the 8 product groups, emblem separator */
export function GroupMarquee() {
  const row = [...GROUPS, ...GROUPS]
  return (
    <section aria-label="Product groups" className="icc-marquee-wrap relative overflow-hidden border-b border-black/[.06] bg-paper py-6">
      <div className="icc-marquee flex w-max items-center" style={{ ['--mq-dur' as string]: '46s' }}>
        {row.map((g, i) => (
          <Link key={i} to={`/products?group=${encodeURIComponent(g)}`} tabIndex={i >= GROUPS.length ? -1 : 0} aria-hidden={i >= GROUPS.length || undefined}
            className="flex items-center gap-6 pr-6 font-display text-[clamp(1.4rem,3vw,2.4rem)] font-extrabold tracking-[-0.03em] text-ink/85 hover:text-leaf-700">
            {g}<sup className="text-sm font-bold text-leaf-600">{countOf(g)}</sup>
            <img src="/images/branding/indus/indus-emblem-transparent.png" alt="" width={240} height={240} className="size-9 opacity-90" loading="lazy" />
          </Link>
        ))}
      </div>
    </section>
  )
}

/* Generic auto-advancing rail with position + arrows */
export function Rail({ children, count, label, className, auto = true }: { children: React.ReactNode; count: number; label: string; className?: string; auto?: boolean }) {
  const [wrapRef, vis] = useVisible<HTMLDivElement>(0.3)
  const sc = useRef<HTMLDivElement>(null)
  const [idx, setIdx] = useState(0)
  const hold = useRef(0)
  const step = () => { const el = sc.current; const c = el?.querySelector<HTMLElement>('[data-card]'); return c ? c.offsetWidth + 16 : 300 }
  const go = (d: number) => {
    const el = sc.current; if (!el) return
    const max = el.scrollWidth - el.clientWidth - 2
    if (d > 0 && el.scrollLeft >= max) el.scrollTo({ left: 0, behavior: 'smooth' })
    else el.scrollBy({ left: d * step(), behavior: 'smooth' })
  }
  useEffect(() => {
    const el = sc.current; if (!el) return
    const on = () => setIdx(Math.min(count - 1, Math.round(el.scrollLeft / step())))
    el.addEventListener('scroll', on, { passive: true }); return () => el.removeEventListener('scroll', on)
  }, [count])
  useEffect(() => { sc.current?.scrollTo({ left: 0 }); setIdx(0) }, [count, label])
  useEffect(() => {
    if (!auto || !vis || prefersReduced()) return
    const t = setInterval(() => { if (Date.now() - hold.current > 6000) go(1) }, 3200)
    return () => clearInterval(t)
  }, [vis, auto])
  const pause = () => { hold.current = Date.now() }
  return (
    <div ref={wrapRef} className={className} onPointerDown={pause} onPointerEnter={pause} onFocus={pause} onWheel={pause}>
      <div ref={sc} role="region" aria-label={label} tabIndex={0}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-6 pt-2 sm:scroll-px-8 sm:px-8 xl:scroll-px-[max(2rem,calc((100vw-1320px)/2+2rem))] xl:px-[max(2rem,calc((100vw-1320px)/2+2rem))]">
        {children}
      </div>
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="font-display text-sm font-bold tabular-nums text-ink">{pad2(idx + 1)} <span className="text-ink/70">/ {pad2(count)}</span></span>
          <span className="h-[3px] w-28 overflow-hidden rounded-full bg-black/10 sm:w-48"><span className="block h-full rounded-full bg-leaf-600 transition-[width] duration-500" style={{ width: `${((idx + 1) / Math.max(1, count)) * 100}%` }} /></span>
        </div>
        <div className="flex gap-2">
          <button type="button" aria-label="Previous" onClick={() => { pause(); go(-1) }} className="grid size-11 place-items-center rounded-full border border-black/10 bg-white hover:bg-leaf-50"><ArrowIcon className="size-4 rotate-180" /></button>
          <button type="button" aria-label="Next" onClick={() => { pause(); go(1) }} className="grid size-11 place-items-center rounded-full bg-ink text-white hover:bg-leaf-800"><ArrowIcon className="size-4" /></button>
        </div>
      </div>
    </div>
  )
}

export function ProductCard({ p, i }: { p: (typeof products)[number]; i?: number }) {
  const cut = useCutouts()[p.slug]
  return (
    <Link data-card to={`/products/${p.slug}`} className="group relative w-[232px] shrink-0 snap-start overflow-hidden rounded-[24px] border border-black/[.07] bg-white p-2.5 shadow-[0_1px_2px_rgba(12,26,18,.04),0_10px_28px_-14px_rgba(12,26,18,.22)] transition-[transform,box-shadow] duration-500 hover:-translate-y-1.5 hover:shadow-[0_24px_50px_-22px_rgba(31,109,66,.45)] sm:w-[260px]">
      {cut
        ? <Img src={cut} fallback={pimg(p.slug, 'card')} alt={`${p.name} pack`} ratio="375/480" fit="contain" className="rounded-[18px] bg-[radial-gradient(80%_70%_at_50%_40%,#ffffff,#e3f4ea)]" imgClassName="p-5 drop-shadow-[0_18px_18px_rgba(12,26,18,.25)] group-hover:scale-[1.05] group-hover:-rotate-2" />
        : <Img src={pimg(p.slug, 'card')} fallback={p.sheetImageUrl || p.imageUrl} alt={`${p.name} pack`} ratio="375/480" className="rounded-[18px] bg-[#b9bcbc]" imgClassName="group-hover:scale-[1.04]" />}
      <div className="px-1.5 pb-1.5 pt-3.5">
        <p className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[.14em] text-leaf-700"><span>{groupOf(p.category)}</span>{i !== undefined && <span className="text-ink/70">{pad2(i + 1)}</span>}</p>
        <p className="mt-1 font-display text-xl font-extrabold tracking-[-0.02em] text-ink">{p.name}</p>
        <p className="mt-0.5 line-clamp-1 text-sm text-ink/65">{p.formulation}</p>
        <span className="mt-2 inline-block rounded-full bg-leaf-50 px-2.5 py-1 font-mono text-[11px] text-leaf-800">{p.code}</span>
      </div>
    </Link>
  )
}

/* 3. Need picker (interaction #2) */
const NEEDS = [
  { key: 'pests', label: 'Pests', te: 'పురుగులు', groups: ['Insecticides'], icon: 'M12 7a3 3 0 1 0 0 .1M7 13h10M8 9l-3-2m11 2 3-2M8 17l-3 2m11-2 3 2M12 10v9' },
  { key: 'weeds', label: 'Weeds', te: 'కలుపు', groups: ['Herbicides'], icon: 'M12 21V9m0 4c-3 0-5-2-5-5 3 0 5 2 5 5zm0-3c0-3 2-5 5-5 0 3-2 5-5 5z' },
  { key: 'disease', label: 'Disease', te: 'తెగుళ్లు', groups: ['Fungicides & Bactericides'], icon: 'M5 19C5 11 10 6 19 5c-1 9-6 14-14 14zm4-4h.01M12 11h.01M14 15h.01' },
  { key: 'feeding', label: 'Feeding', te: 'పోషణ', groups: ['Micronutrients', 'Water-Soluble Fertilizers', 'Organic Fertilizers'], icon: 'M12 3.5s6 6.4 6 10.6A6 6 0 0 1 6 14.1C6 9.9 12 3.5 12 3.5z' },
  { key: 'bio', label: 'Natural boost', te: 'జీవ శక్తి', groups: ['Biofertilizers', 'Bio Stimulants & PGR'], icon: 'M12 20v-7m0 0c0-4 3-7 7-7 0 4-3 7-7 7zm0 0c0-3.2-2.4-5.6-5.6-5.6 0 3.2 2.4 5.6 5.6 5.6z' },
]
export function NeedPicker() {
  const [k, setK] = useState(0)
  const need = NEEDS[k]
  const list = useMemo(() => products.filter(p => need.groups.includes(groupOf(p.category))).sort((a, b) => Number(!!b.isFeatured) - Number(!!a.isFeatured)), [need])
  const shown = list.slice(0, 12)
  const viewAll = need.groups.length === 1 ? `/products?group=${encodeURIComponent(need.groups[0])}` : '/products'
  return (
    <section id="need" aria-labelledby="need-h" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Find your solution" telugu="మీ పంటకు ఏం కావాలి?" title={<span id="need-h">What does your crop</span>} accent="need?" />
          <p className="max-w-sm text-[15px] text-ink/65">Pick a need. We show the matching Indus product range, by category.</p>
        </div>
        <div role="tablist" aria-label="Crop need" className="no-scrollbar -mx-5 mt-10 flex gap-2.5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {NEEDS.map((n, i) => (
            <button key={n.key} role="tab" aria-selected={i === k} onClick={() => setK(i)}
              className={cn('group flex shrink-0 items-center gap-3 rounded-full border py-2 pl-2 pr-5 text-left transition-[background-color,border-color,box-shadow,transform] duration-300',
                i === k ? 'border-leaf-700 bg-leaf-700 text-white shadow-[0_14px_30px_-14px_rgba(31,109,66,.8)]' : 'border-black/10 bg-white text-ink hover:-translate-y-0.5 hover:border-leaf-600/40')}>
              <span className={cn('grid size-10 place-items-center rounded-full', i === k ? 'bg-white/15' : 'bg-leaf-50 text-leaf-700')}>
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={n.icon} /></svg>
              </span>
              <span className="leading-tight"><span className="block text-[15px] font-bold">{n.label}</span><span lang="te" className={cn('block font-telugu text-[12px]', i === k ? 'text-white/80' : 'text-soil-600')}>{n.te}</span></span>
            </button>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <AnimatePresence mode="wait">
            <motion.p key={need.key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="text-[15px] text-ink/75">
              <b className="font-display text-2xl text-ink">{list.length}</b> products in {need.groups.join(', ')}
            </motion.p>
          </AnimatePresence>
          <Button to={viewAll} variant="secondary" size="sm">View all {list.length} <ArrowIcon /></Button>
        </div>
      </div>
      <Rail key={need.key} count={shown.length} label={`${need.label} products`} className="mt-6">
        {shown.map((p, i) => <ProductCard key={p.slug} p={p} i={i} />)}
      </Rail>
    </section>
  )
}

/* 4. Seed-to-harvest journey */
const STAGES: { te: string; read: string; en: string; to: string; img: string; ai?: string; video?: string; note: string }[] = [
  { te: 'విత్తనం', read: 'Vithanam', en: 'Seed', to: '/seeds', ai: 'seedling', video: '/video/seedling-timelapse.mp4', img: 'indus-field-veg-plot', note: 'INDAS F1 hybrid vegetable seeds' },
  { te: 'మొక్క', read: 'Mokka', en: 'Seedling', to: '/products?group=Biofertilizers', img: 'indus-field-paddy-vaadi', note: 'Biofertilizers for roots and soil' },
  { te: 'పోషణ', read: 'Poshana', en: 'Nutrition', to: '/products?group=Water-Soluble%20Fertilizers', ai: 'soil-hands', img: 'indus-field-fertik-rice', note: 'Water-soluble, micronutrient and organic feeding' },
  { te: 'రక్షణ', read: 'Rakshana', en: 'Protection', to: '/products?group=Insecticides', ai: 'leaf-droplet', video: '/video/leaf-droplet.mp4', img: 'indus-field-spraying-demo', note: 'Insecticides, herbicides, fungicides' },
  { te: 'పంట', read: 'Panta', en: 'Harvest', to: '/gallery', ai: 'chilli-harvest', img: 'indus-farmer-crop-chilli-smile', note: 'Farmers and field results' },
]
export function Journey() {
  return (
    <section aria-labelledby="journey-h" className="relative overflow-hidden bg-soil-100/60 py-20 sm:py-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <SectionHeading eyebrow="Seed to harvest" telugu="విత్తనం నుండి పంట వరకు" title={<span id="journey-h">One partner, every</span>} accent="stage." lead="From the seed you sow to the crop you sell: one Indus range for each stage." />
      </div>
      <div className="relative mt-12">
        <svg aria-hidden className="pointer-events-none absolute left-0 top-[42%] hidden h-24 w-full lg:block" viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path d="M0 60 C 200 10 380 90 600 50 S 1000 10 1200 55 1440 40 1440 40" fill="none" stroke="#875026" strokeOpacity=".35" strokeWidth="2" strokeDasharray="6 10" />
        </svg>
        <ol className="no-scrollbar relative flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 sm:scroll-px-8 sm:px-8 lg:mx-auto lg:grid lg:max-w-[1320px] lg:grid-cols-5 lg:overflow-visible">
          {STAGES.map((s, i) => {
            const g = gimg(s.img)
            return (
              <li key={s.en} className={cn('w-[74vw] max-w-[300px] shrink-0 snap-start lg:w-auto lg:max-w-none', i % 2 === 1 && 'lg:translate-y-10')}>
                <Reveal delay={i * 90}>
                  <Link to={s.to} className="group block overflow-hidden rounded-[26px] border border-black/[.06] bg-white p-2 shadow-[0_14px_36px_-20px_rgba(74,47,27,.45)] transition-transform duration-500 hover:-translate-y-1.5">
                    <div className="relative">
                      {s.video && <StageVideo src={s.video} />}
                      <Img src={s.ai ? `/media/ai/${s.ai}-900.webp` : g ? opt(g.imageUrl) : ''} fallback={g?.imageUrl} alt={s.ai ? `${s.en} stage` : g?.altText || s.en} ratio="4/3" className="rounded-[20px]" imgClassName="group-hover:scale-[1.05]" />
                      <span className="absolute left-3 top-3 z-[2] grid size-11 place-items-center rounded-full bg-white font-display text-sm font-extrabold text-ink shadow">{pad2(i + 1)}</span>
                    </div>
                    <div className="px-2 pb-2 pt-4">
                      <p lang="te" className="font-telugu text-2xl font-bold text-leaf-800">{s.te}</p>
                      <p className="text-sm font-semibold text-ink/60">{s.read} · {s.en}</p>
                      <p className="mt-2 flex items-center justify-between gap-2 text-[14px] text-ink/75">{s.note} <ArrowIcon className="size-4 shrink-0 text-leaf-700" /></p>
                    </div>
                  </Link>
                </Reveal>
              </li>
            )
          })}
        </ol>
        <p className="mt-2 px-5 text-center text-xs font-semibold uppercase tracking-[.2em] text-ink/70 lg:hidden">Swipe · 05 stages</p>
      </div>
    </section>
  )
}

/** Muted looping clip over the stage photo; plays only on screen; hides itself if the file is missing. */
function StageVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [ok, setOk] = useState(true)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const v = ref.current; if (!v || prefersReduced() || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!v.src) v.src = src; v.play().then(() => setOn(true)).catch(() => {}) } else v.pause()
    }, { threshold: .4 })
    io.observe(v); return () => io.disconnect()
  }, [src])
  if (!ok) return null
  return <video ref={ref} muted playsInline loop preload="none" aria-hidden="true" onError={() => setOk(false)}
    className={cn('absolute inset-0 z-[1] size-full rounded-[20px] object-cover transition-opacity duration-700', on ? 'opacity-100' : 'opacity-0')} />
}

/* Soil-edge curved divider (designed transition #1) */
export function SoilEdge({ from = '#f3ebe399', to = '#0b3d27', flip }: { from?: string; to?: string; flip?: boolean }) {
  return (
    <div aria-hidden className="relative h-16 sm:h-24" style={{ background: from, transform: flip ? 'scaleY(-1)' : undefined }}>
      <svg viewBox="0 0 1440 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path fill={to} d="M0 100V58c90-14 170-34 260-30 110 5 150 34 260 36s170-40 290-42 180 30 300 34 160-26 240-30 70 10 90 14v60z" />
        <path fill={to} fillOpacity=".35" d="M0 100V40c120 20 220-10 340 0s200 34 330 26 230-44 380-36 250 30 390 20v50z" />
      </svg>
    </div>
  )
}

/* 5. True numbers band */
export function Numbers() {
  const [ref, visNow] = useVisible<HTMLDivElement>(0.01)
  const [vis, setVis] = useState(false)
  useEffect(() => { if (visNow) setVis(true) }, [visNow])
  const items = [
    { n: 2009, label: 'Serving farmers since', pre: '' },
    { n: products.length, label: 'Crop solutions', pre: '' },
    { n: seeds.length, label: 'INDAS F1 hybrid seed varieties', pre: '' },
    { n: 5, label: 'States: TS, AP, KA, MH, TN', pre: '' },
  ]
  return (
    <section aria-label="Indus in numbers" className="relative overflow-hidden bg-leaf-900 pb-20 pt-10 text-white sm:pb-28">
      <div aria-hidden className="absolute -right-24 -top-24 size-[420px] rounded-full bg-leaf-500/20 blur-3xl" />
      <div ref={ref} className="relative mx-auto grid max-w-[1320px] gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {items.map((it, i) => <Stat key={i} {...it} run={vis} year={i === 0} />)}
        </div>
        <div className="relative mx-auto grid size-44 place-items-center sm:size-52">
          <svg viewBox="0 0 200 200" className="icc-spin absolute inset-0 size-full" aria-hidden>
            <defs><path id="circ" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" /></defs>
            <text fill="#f2b705" fontSize="13" fontWeight="700" letterSpacing="2.2"><textPath href="#circ" textLength="486" lengthAdjust="spacing">SCIENCE FOR SUSTAINABILITY · ISO 9001:2015 · </textPath></text>
          </svg>
          <div className="grid size-24 place-items-center rounded-full bg-white shadow-[0_10px_40px_-10px_rgba(0,0,0,.5)] sm:size-28">
            <img src="/images/branding/indus/indus-emblem-transparent.png" alt="Indus emblem" className="size-16 sm:size-20" loading="lazy" />
          </div>
        </div>
      </div>
      <div className="relative mx-auto mt-12 max-w-[1320px] px-5 sm:px-8">
        <p className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/85">
          <span className="rounded-full bg-harvest-500 px-2.5 py-0.5 text-xs font-bold text-ink">ISO 9001:2015</span> Certified company · Part of Indus Crop Care Group
        </p>
      </div>
    </section>
  )
}
function Stat({ n, label, run, year }: { n: number; label: string; run: boolean; year?: boolean; pre?: string }) {
  const v = useCount(n, run, year ? 1800 : 1300)
  const shown = year ? n : v
  return (
    <div>
      <p className="font-display text-[clamp(2.8rem,6vw,5rem)] font-extrabold leading-none tracking-[-0.05em] tabular-nums">{shown}</p>
      <p className="mt-3 max-w-[14rem] text-[15px] text-white/75">{label}</p>
    </div>
  )
}
