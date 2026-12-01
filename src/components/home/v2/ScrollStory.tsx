import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { products } from '../../../lib/data'
import { ArrowIcon, cn } from '../../ui'
import { useCutouts, prefersReduced } from '../hooks'
import { PackCard, pickCutouts } from './Plinth'

type Ch = { n: string; title: string; te: string; teRead: string; line: string; range: string; to: string; groups?: string[]; slugs?: string[]; veg?: string[]; scene?: string }
const CH: Ch[] = [
  { n: '01', title: 'Seed', te: 'విత్తనం', teRead: 'Vithanam', line: 'It starts with the seed. INDAS F1 hybrids for vegetables and flowers.', range: 'INDAS F1 Hybrid Seeds', to: '/seeds', veg: ['chilli', 'tomato', 'okra'] },
  { n: '02', title: 'Sprout', te: 'మొలక', teRead: 'Molaka', line: 'Early growth, living soil. Ranges made to work with the soil from day one.', range: 'Biofertilizers · Bio Stimulants', to: '/products?group=Biofertilizers', groups: ['Biofertilizers', 'Bio Stimulants & PGR'] },
  { n: '03', title: 'Nourish', te: 'పోషణ', teRead: 'Poshana', line: 'Balanced feeding through the season, from water-soluble grades to micronutrients.', range: 'Water-Soluble Fertilizers · Micronutrients', to: '/products?group=Water-Soluble%20Fertilizers', groups: ['Water-Soluble Fertilizers', 'Micronutrients'], scene: '/media/v2/crops/maize-1600.webp' },
  { n: '04', title: 'Protect', te: 'రక్షణ', teRead: 'Rakshana', line: 'Guarding the crop you worked for, across insecticides, fungicides and herbicides.', range: 'Insecticides · Fungicides · Herbicides', to: '/products?group=Insecticides', groups: ['Insecticides', 'Fungicides & Bactericides', 'Herbicides'], scene: '/media/v2/crops/cotton-1600.webp' },
  { n: '05', title: 'Harvest', te: 'పంట', teRead: 'Panta', line: 'Season-long combos named for the crop: paddy, cotton and chilli.', range: 'Indus Dharthi Combos', to: '/products?group=Micronutrients', slugs: ['indus-dharthi-combo-paddy', 'indus-dharthi-combo-cotton', 'indus-dharthi-combo-chilli'], scene: '/media/v2/crops/chilli-1600.webp' },
]
const FRAMES = 47
const frameUrl = (i: number) => `/media/v2/seedling/f${String(i + 1).padStart(2, '0')}.webp`
const SEED_END = 0.4 // chapters 01-02 scrub the seedling time-lapse

function useChapterPacks() {
  const map = useCutouts()
  return useMemo(() => CH.map(c => {
    if (c.veg) return c.veg.map(v => ({ key: v, src: `/media/v2/veg/${v}.webp`, alt: `INDAS ${v} seed range`, veg: true }))
    const list = c.slugs ? products.filter(p => c.slugs!.includes(p.slug) && map[p.slug]) : pickCutouts(c.groups || [], map, 3)
    return list.map(p => ({ key: p.slug, src: map[p.slug], alt: p.name, veg: false, to: `/products/${p.slug}` }))
  }), [map])
}

function Packs({ items, w }: { items: { key: string; src: string; alt: string; veg: boolean; to?: string }[]; w: number }) {
  return (
    <div className="flex items-end justify-center gap-2 sm:gap-4">
      {items.map((it, k) => it.veg ? (
        <motion.span key={it.key} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: .7, delay: k * .08, ease: [.2, .8, .2, 1] }}
          className="block overflow-hidden rounded-[24px] border border-white/70 shadow-[0_24px_48px_-24px_rgba(0,0,0,.55),0_2px_6px_rgba(0,0,0,.12)]" style={{ width: w, height: Math.round(w * 1.3) }}>
          <img src={it.src} alt={it.alt} loading="lazy" className="size-full object-cover" />
        </motion.span>
      ) : (
        <motion.span key={it.key} initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: .7, delay: k * .09, ease: [.2, .8, .2, 1] }}>
          <PackCard src={it.src} alt={it.alt} name={w >= 120 ? it.alt.replace(/^INDUS /i, '').replace(/DHARTHI COMBO \((\w+)\)/i, 'Dharthi · $1').replace(/\s*\(.*$/, '') : undefined} to={it.to} w={w} />
        </motion.span>
      ))}
    </div>
  )
}

/* SIGNATURE: "From one drop to the harvest", pinned ~2 screens on desktop */
export function ScrollStory() {
  const packs = useChapterPacks()
  return (
    <section id="journey" aria-labelledby="story-h" className="relative bg-[#0b140d]">
      <h2 id="story-h" className="sr-only">From one drop to the harvest</h2>
      <StoryDesktop packs={packs} />
      <StoryMobile packs={packs} />
    </section>
  )
}

function StoryDesktop({ packs }: { packs: ReturnType<typeof useChapterPacks> }) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const imgs = useRef<HTMLImageElement[]>([])
  const [p, setP] = useState(0)
  const [desk, setDesk] = useState(false)
  const lastFrame = useRef(-1)

  useEffect(() => {
    const mq = matchMedia('(min-width: 1024px)'); const on = () => setDesk(mq.matches); on()
    mq.addEventListener('change', on); return () => mq.removeEventListener('change', on)
  }, [])

  const draw = (i: number, force = false) => {
    const c = canvas.current; const im = imgs.current[i]
    if (!c || !im || !im.complete || !im.naturalWidth) return
    if (!force && lastFrame.current === i) return
    const dpr = Math.min(1.5, devicePixelRatio || 1)
    const W = Math.round(c.clientWidth * dpr), H = Math.round(c.clientHeight * dpr)
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H }
    const ctx = c.getContext('2d'); if (!ctx) return
    const s = Math.max(W / im.naturalWidth, H / im.naturalHeight)
    const dw = im.naturalWidth * s, dh = im.naturalHeight * s
    ctx.drawImage(im, (W - dw) / 2, (H - dh) * .62, dw, dh)
    lastFrame.current = i
  }

  // preload frames only on desktop, when the section is near
  useEffect(() => {
    if (!desk || !wrap.current) return
    let started = false
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started) return
      started = true; io.disconnect()
      imgs.current = Array.from({ length: FRAMES }, (_, i) => {
        const im = new Image(); im.decoding = 'async'; im.src = frameUrl(i)
        im.onload = () => { if (i === 0 || i === lastFrame.current) draw(i, true) }
        return im
      })
    }, { rootMargin: '1200px' })
    io.observe(wrap.current); return () => io.disconnect()
  }, [desk])

  useEffect(() => {
    if (!desk) return
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = wrap.current; if (!el) return
        const r = el.getBoundingClientRect()
        const k = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)))
        setP(k)
        const f = Math.round(Math.min(1, k / SEED_END) * (FRAMES - 1))
        if (imgs.current[f]?.complete) draw(f)
        else { for (let j = f; j >= 0; j--) if (imgs.current[j]?.complete) { draw(j); break } }
      })
    }
    const rs = () => { lastFrame.current = -1; on() }
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', rs)
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); removeEventListener('resize', rs) }
  }, [desk])

  const ci = Math.min(CH.length - 1, Math.floor(p * CH.length * 0.9999))
  const c = CH[ci]
  const jump = (i: number) => {
    const el = wrap.current; if (!el) return
    const top = el.getBoundingClientRect().top + scrollY
    const y = top + ((i + .5) / CH.length) * (el.offsetHeight - innerHeight)
    scrollTo({ top: y, behavior: prefersReduced() ? 'auto' : 'smooth' })
  }

  return (
    <div ref={wrap} className="relative hidden lg:block" style={{ height: '300vh' }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* background: seedling scrub (canvas) then crop scenes */}
        <img src={frameUrl(0)} alt="" aria-hidden className="absolute inset-0 size-full object-cover" style={{ objectPosition: '50% 62%' }} />
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
        {CH.map((x, i) => x.scene && (
          <img key={x.n} src={x.scene} alt="" aria-hidden loading="lazy" decoding="async"
            className="absolute inset-0 size-full object-cover transition-[opacity,transform] duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
            style={{ opacity: ci >= i ? (ci === i ? 1 : 0) : 0, transform: ci === i ? 'scale(1.0)' : 'scale(1.06)' }} />
        ))}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,16,9,.86)_0%,rgba(5,16,9,.55)_42%,rgba(5,16,9,.12)_75%)]" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#050f08]/85 to-transparent" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#050f08]/70 to-transparent" />

        {/* giant outlined chapter number */}
        <AnimatePresence mode="wait">
          <motion.span key={c.n} aria-hidden initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: .7 }}
            className="pointer-events-none absolute right-[4vw] top-[9vh] select-none font-display text-[min(30vw,40vh)] font-extrabold leading-none tracking-[-0.06em] text-white/[.06] [-webkit-text-stroke:1.5px_rgba(255,255,255,.38)]">
            {c.n}
          </motion.span>
        </AnimatePresence>

        <div className="relative mx-auto grid h-full max-w-[1320px] grid-cols-[64px_1fr_1fr] items-center gap-8 px-8 pt-20 pb-24">
          {/* chapter rail */}
          <ol className="relative flex h-[46vh] flex-col justify-between" aria-label="Chapters">
            <span aria-hidden className="absolute left-[19px] top-2 bottom-2 w-px bg-white/20" />
            <span aria-hidden className="absolute left-[18px] top-2 w-[3px] rounded-full bg-harvest-500 transition-[height] duration-150" style={{ height: `calc(${p * 100}% - ${p * 16}px)` }} />
            {CH.map((x, i) => (
              <li key={x.n} className="relative">
                <button type="button" onClick={() => jump(i)} aria-current={i === ci ? 'step' : undefined}
                  className={cn('flex items-center gap-3 rounded-full text-left font-display text-sm font-extrabold tabular-nums transition-colors', i === ci ? 'text-white' : 'text-white/55 hover:text-white')}>
                  <span className={cn('grid size-11 place-items-center rounded-full border transition-all', i <= ci ? 'border-harvest-500 bg-harvest-500 text-ink' : 'border-white/30 bg-black/30 backdrop-blur')}>{x.n}</span>
                  <span className="sr-only">{x.title}</span>
                </button>
              </li>
            ))}
          </ol>

          {/* text */}
          <div className="text-white">
            <p className="text-[13px] font-bold uppercase tracking-[.22em] text-harvest-500">From one drop to the harvest</p>
            <AnimatePresence mode="wait">
              <motion.div key={c.n} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: .7, ease: [.2, .8, .2, 1] }}>
                <h3 className="mt-4 font-display text-[clamp(3.6rem,7.4vw,7rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-balance">{c.title}<span className="text-harvest-500">.</span></h3>
                <p className="mt-3 font-telugu text-2xl font-semibold text-white/90" lang="te">{c.te} <span className="font-sans text-sm font-medium text-white/60">({c.teRead})</span></p>
                <p className="mt-5 max-w-[34ch] text-[17px] leading-[1.6] text-white/80">{c.line}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* range as studio cards (UI layer) */}
          <div className="flex flex-col items-center self-end">
            <AnimatePresence mode="wait">
              <motion.div key={c.n} className="flex flex-col items-center" exit={{ opacity: 0 }} transition={{ duration: .25 }}>
                <Packs items={packs[ci]} w={164} />
                <div className="mt-5 flex items-center gap-3 rounded-full border border-white/15 bg-black/35 py-1.5 pl-5 pr-1.5 backdrop-blur-md">
                  <span className="text-[15px] font-bold text-white">{c.range}</span>
                  <Link to={c.to} className="inline-flex h-11 items-center gap-2 rounded-full bg-harvest-500 px-4 text-sm font-bold text-ink transition-transform hover:-translate-y-0.5">See range <ArrowIcon /></Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* bottom progress line with chapter labels */}
        <div className="absolute inset-x-0 bottom-7">
          <div className="mx-auto max-w-[1320px] px-8">
            <div className="relative h-[3px] rounded-full bg-white/15">
              <span className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-leaf-500 to-harvest-500" style={{ width: `${p * 100}%` }} />
            </div>
            <div className="mt-2 grid grid-cols-5 text-[12px] font-bold uppercase tracking-[.14em]">
              {CH.map((x, i) => <span key={x.n} className={cn('transition-colors', i === ci ? 'text-white' : 'text-white/45')}>{x.n} {x.title}</span>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StoryMobile({ packs }: { packs: ReturnType<typeof useChapterPacks> }) {
  const sc = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  useEffect(() => {
    const el = sc.current; if (!el) return
    const on = () => { const w = el.firstElementChild ? (el.firstElementChild as HTMLElement).offsetWidth + 12 : 300; setI(Math.max(0, Math.min(CH.length - 1, Math.round(el.scrollLeft / w)))) }
    el.addEventListener('scroll', on, { passive: true }); return () => el.removeEventListener('scroll', on)
  }, [])
  return (
    <div className="relative overflow-hidden pb-12 lg:hidden">
      <div className="relative h-[62svh] min-h-[420px] overflow-hidden">
        <video src="/video/seedling-timelapse.mp4" poster="/video/seedling-timelapse.jpg" autoPlay={!prefersReduced()} muted loop playsInline preload="metadata" aria-hidden className="absolute inset-0 size-full object-cover" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,16,9,.55),rgba(5,16,9,.1)_40%,#0b140d)]" />
        <div className="absolute inset-x-0 top-0 px-5 pt-24 text-white">
          <p className="text-[12px] font-bold uppercase tracking-[.22em] text-harvest-500">Seed to harvest</p>
          <p className="mt-3 font-display text-[2.6rem] font-extrabold leading-[1.05] tracking-[-0.02em] text-balance">From one drop to the <span className="text-harvest-500">harvest.</span></p>
        </div>
      </div>
      <div className="relative -mt-24 px-5">
        <div className="mb-4 flex items-center gap-3 text-white">
          <span className="font-display text-sm font-extrabold tabular-nums">{CH[i].n} <span className="text-white/50">/ 05</span></span>
          <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/15"><span className="block h-full rounded-full bg-harvest-500 transition-[width] duration-300" style={{ width: `${((i + 1) / CH.length) * 100}%` }} /></span>
        </div>
      </div>
      <div ref={sc} className="no-scrollbar relative flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5" role="region" aria-label="Seed to harvest chapters" tabIndex={0}>
        {CH.map((c, k) => (
          <article key={c.n} className="relative w-[84%] max-w-[340px] shrink-0 snap-start overflow-hidden rounded-[24px] border border-white/10 text-white shadow-[0_24px_50px_-20px_rgba(0,0,0,.7)]">
            <img src={c.scene ? c.scene.replace('-1600', '-800') : frameUrl(k === 0 ? 8 : 44)} alt="" aria-hidden loading="lazy" className="absolute inset-0 size-full object-cover" />
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,16,9,.78),rgba(5,16,9,.35)_45%,rgba(5,16,9,.85))]" />
            <div className="relative flex min-h-[460px] flex-col p-5">
              <span className="font-display text-[4.2rem] font-extrabold leading-none tracking-[-0.05em] text-white/[.08] [-webkit-text-stroke:1.2px_rgba(255,255,255,.5)]">{c.n}</span>
              <h3 className="mt-1 font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.02em]">{c.title}<span className="text-harvest-500">.</span> <span lang="te" className="font-telugu text-lg font-semibold text-white/85">{c.te}</span></h3>
              <p className="mt-2 text-[16px] leading-[1.6] text-white/80">{c.line}</p>
              <div className="mt-auto pt-4"><Packs items={packs[k]} w={86} /></div>
              <Link to={c.to} className="mt-3 inline-flex h-11 items-center justify-between gap-2 rounded-full bg-white/95 pl-4 pr-1.5 text-[14px] font-bold text-ink">
                <span className="line-clamp-1">{c.range}</span><span className="grid size-8 shrink-0 place-items-center rounded-full bg-harvest-500"><ArrowIcon /></span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
