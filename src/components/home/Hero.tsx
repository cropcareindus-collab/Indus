import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { products, seeds, waLink, groupOf } from '../../lib/data'
import { Button, WhatsAppIcon, ArrowIcon, cn } from '../ui'
import { onIntroDone } from '../layout/intro-state'
import { useCutoutsState, prefersReduced, pad2 } from './hooks'

type Range = { group?: string; key: string; label: string; te: string; teRead: string; ghost: string; slug: string; kind: 'product' | 'seed'; to: string; tint: string; glow: string }
const RANGES: Range[] = [
  { key: 'protect', label: 'Protect', te: 'రక్షణ', teRead: 'Rakshana', group: 'Insecticides', ghost: 'PROTECT', slug: 'indus-abola', kind: 'product', to: '/products?group=Insecticides', tint: 'rgba(6,40,26,.62)', glow: '#00a658' },
  { key: 'nourish', label: 'Nourish', te: 'పోషణ', teRead: 'Poshana', group: 'Water-Soluble Fertilizers', ghost: 'NOURISH', slug: 'indus-00-00-50', kind: 'product', to: '/products?group=Water-Soluble%20Fertilizers', tint: 'rgba(74,47,27,.58)', glow: '#f2b705' },
  { key: 'bio', label: 'Bio', te: 'జీవ', teRead: 'Jeeva', group: 'Biofertilizers', ghost: 'BIO', slug: 'indus-psb', kind: 'product', to: '/products?group=Biofertilizers', tint: 'rgba(19,86,52,.55)', glow: '#7dd96f' },
  { key: 'seeds', label: 'Seeds', te: 'విత్తనం', teRead: 'Vithanam', ghost: 'GROW', slug: 'f1-hybrid-chilli-ias-603', kind: 'seed', to: '/seeds', tint: 'rgba(80,30,10,.5)', glow: '#ff6a3d' },
]

function subjectOf(r: Range, cut: Record<string, string>) {
  if (r.kind === 'seed') {
    const s = seeds.find(x => x.slug === r.slug) ?? seeds.find(x => /chilli/i.test(x.name)) ?? seeds[0]
    return { name: `INDAS ${s.code}`, sub: s.name, img: String(s.imageUrl).replace(/\.jpg$/, '-sheet.jpg'), slug: s.slug, href: `/seeds/${s.slug}`, opt: '' }
  }
  void cut
  const p = products.find(x => x.slug === r.slug) ?? products.find(x => groupOf(x.category) === r.group) ?? products[0]
  return { name: p.name, sub: p.formulation ?? p.category, img: p.imageUrl ?? '', opt: `/media/opt/products/${p.slug}-600.webp`, slug: p.slug, href: `/products/${p.slug}` }
}

const LEAF = 'M2 30C2 13 14 2 32 2c0 18-12 30-30 28z'
const FLOATS = [
  { x: '50%', y: '30%', s: 40, d: 0.2, r: -20, blur: 0, kind: 'leaf', desk: true },
  { x: '88%', y: '16%', s: 30, d: 0.35, r: 40, blur: 0, kind: 'drop' },
  { x: '46%', y: '12%', s: 22, d: 0.5, r: 10, blur: 1, kind: 'drop', desk: true },
  { x: '92%', y: '64%', s: 70, d: 0.9, r: 120, blur: 3, kind: 'leaf' },
  { x: '-2%', y: '86%', s: 84, d: 1.1, r: 200, blur: 4, kind: 'leaf' },
  { x: '60%', y: '84%', s: 26, d: 0.6, r: 0, blur: 0, kind: 'drop' },
]

export default function Hero() {
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(true)
  const [videoOn, setVideoOn] = useState(false)
  const { map: cut, ready } = useCutoutsState()
  const r = RANGES[i]
  const subj = subjectOf(r, cut)
  const cutSrc = cut[subj.slug]
  const root = useRef<HTMLElement>(null)
  const vid = useRef<HTMLVideoElement>(null)

  // video starts only after the intro (and never with reduced motion)
  useEffect(() => onIntroDone(() => { if (!prefersReduced()) setTimeout(() => setVideoOn(true), 150) }), [])
  useEffect(() => {
    const v = vid.current; if (!videoOn || !v) return
    v.src = matchMedia('(max-width: 767px)').matches ? '/video/knc27w4jkld1rpzjjpfa.mp4' : '/video/stfqzv1avxhajh2rpxed.mp4'
    v.play().catch(() => { /* autoplay blocked: poster stays */ })
  }, [videoOn])

  // preload every range's subject so a switch never shows an empty hero
  useEffect(() => {
    if (!ready) return
    RANGES.forEach(rg => { const sj = subjectOf(rg, cut); const src = cut[sj.slug] || sj.opt || sj.img; if (src) { const im = new Image(); im.decoding = 'async'; im.src = src } })
  }, [ready, cut])

  // auto-advance ranges until the visitor picks one
  useEffect(() => {
    if (!auto || prefersReduced()) return
    const t = setInterval(() => { if (!document.hidden && scrollY < innerHeight) setI(n => (n + 1) % RANGES.length) }, 5200)
    return () => clearInterval(t)
  }, [auto])

  // parallax depth: pointer + scroll
  useEffect(() => {
    const el = root.current; if (!el || prefersReduced()) return
    let mx = 0, my = 0, raf = 0
    const layers = Array.from(el.querySelectorAll<HTMLElement>('[data-depth]'))
    const draw = () => {
      raf = 0
      const sy = Math.min(scrollY, innerHeight)
      layers.forEach(l => { const d = parseFloat(l.dataset.depth || '0'); l.style.transform = `translate3d(${mx * d * 26}px, ${my * d * 18 - sy * d * 0.35}px, 0)` })
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(draw) }
    const pm = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; req() }
    addEventListener('pointermove', pm, { passive: true }); addEventListener('scroll', req, { passive: true })
    return () => { removeEventListener('pointermove', pm); removeEventListener('scroll', req); if (raf) cancelAnimationFrame(raf) }
  }, [])

  const pick = (n: number) => { setAuto(false); setI(n) }

  return (
    <section ref={root} aria-label="Indus Crop Care" className="relative isolate flex h-[100svh] min-h-[660px] flex-col overflow-hidden bg-leaf-950 text-white">
      {/* L0: real field video */}
      <div className="absolute inset-0 -z-20" data-depth="0.15">
        <picture>
          <source media="(max-width: 767px)" srcSet="/media/indus-crop-hero-mobile.webp" />
          <img src="/video/stfqzv1avxhajh2rpxed.jpg" alt="" className="absolute inset-0 size-full scale-110 object-cover" fetchPriority="high" />
        </picture>
        <video ref={vid} muted playsInline loop preload="none" aria-hidden="true"
          className={cn('absolute inset-0 size-full scale-110 object-cover transition-opacity duration-1000', videoOn ? 'opacity-100' : 'opacity-0')} />
      </div>
      {/* grade + per-range tint */}
      <div className="absolute inset-0 -z-10 transition-colors duration-1000" style={{ background: r.tint }} />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(6,40,26,.55)_0%,rgba(6,40,26,.1)_40%,rgba(6,40,26,.75)_100%)] lg:bg-[linear-gradient(90deg,rgba(6,40,26,.8)_0%,rgba(6,40,26,.35)_55%,rgba(6,40,26,.15)_100%)]" />

      {/* Ghost word */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[16%] -z-10 flex justify-center lg:bottom-[6%] lg:justify-end lg:pr-[2vw]" data-depth="0.35">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={r.ghost} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: .6, ease: [.2, .8, .2, 1] }}
            className="select-none font-display text-[clamp(4.5rem,17vw,17rem)] font-extrabold leading-none tracking-[-0.06em] text-white/[.13]">
            {r.ghost}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Floating foreground bits (3 depths) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-20">
        {FLOATS.map((f, k) => (
          <div key={k} data-depth={f.d} className={cn('absolute', 'desk' in f && f.desk && 'hidden lg:block')} style={{ left: f.x, top: f.y, filter: f.blur ? `blur(${f.blur}px)` : undefined }}>
            <div className="icc-float" style={{ ['--r' as string]: `${f.r}deg`, ['--fd' as string]: `${6 + k}s` }}>
              {f.kind === 'leaf'
                ? <svg width={f.s} height={f.s} viewBox="0 0 34 34"><path d={LEAF} fill={k % 2 ? '#2d9a5c' : '#00a658'} opacity=".9" /><path d="M4 30 30 4" stroke="#0b3d27" strokeWidth="1.2" opacity=".5" /></svg>
                : <svg width={f.s} height={f.s * 1.3} viewBox="0 0 20 26"><defs><radialGradient id={`hd${k}`} cx="35%" cy="40%" r="70%"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".5" stopColor="#bfeaff" stopOpacity=".55" /><stop offset="1" stopColor="#5cc8f0" stopOpacity=".35" /></radialGradient></defs><path d="M10 1s9 10 9 15.5A9 9 0 0 1 1 16.5C1 11 10 1 10 1z" fill={`url(#hd${k})`} stroke="#fff" strokeOpacity=".6" /></svg>}
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-[1320px] flex-1 grid-rows-[auto_1fr_auto] gap-3 px-5 pb-5 pt-[96px] sm:px-8 lg:grid-cols-[1.08fr_.92fr] lg:grid-rows-[1fr_auto] lg:gap-x-10 lg:pb-8 lg:pt-28">
        {/* Copy */}
        <div className="flex flex-col justify-center lg:row-span-1">
          <p className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[.2em] backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-harvest-500" /> Since 2009 · ISO 9001:2015
          </p>
          <h1 className="font-display text-[clamp(2.5rem,6.4vw,6.25rem)] font-extrabold leading-[.98] tracking-[-0.045em] text-balance">
            Advancing Crop Health. Growing <span className="relative inline-block text-harvest-500">Tomorrow.
              <svg aria-hidden viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-3 w-full text-harvest-500/80 lg:-bottom-2 lg:h-4"><path d="M3 14C60 4 140 3 297 10" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /></svg>
            </span>
          </h1>
          <p lang="te" className="mt-4 font-telugu text-[clamp(1.05rem,1.8vw,1.5rem)] font-semibold text-white/95 lg:mt-6">
            రైతన్నకు భరోసా.. ఇండస్ ఉత్పాదనలు
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5 lg:mt-8 lg:gap-3">
            <Button to="/products" variant="gold" size="lg" className="h-12 px-4 text-[14px] sm:px-5 sm:text-[15px] lg:h-14 lg:px-7 lg:text-base">Explore products <ArrowIcon /></Button>
            <Button href={waLink('Hello Indus Crop Care, I would like product advice for my crop.')} variant="light" size="lg" className="h-12 px-4 text-[14px] sm:px-5 sm:text-[15px] lg:h-14 lg:px-7 lg:text-base" icon={<WhatsAppIcon />}>WhatsApp</Button>
          </div>
        </div>

        {/* Subject */}
        <div className="relative flex min-h-0 items-end justify-center lg:row-span-2 lg:items-center" data-depth="0.5">
          <div aria-hidden className="absolute bottom-[6%] left-1/2 h-10 w-[60%] -translate-x-1/2 rounded-[50%] bg-black/45 blur-2xl lg:bottom-[10%]" />
          <div aria-hidden className="absolute left-1/2 top-1/2 size-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50 blur-3xl transition-colors duration-1000" style={{ background: r.glow }} />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={subj.slug} initial={{ opacity: 0, y: 40, rotate: -4, scale: .94 }} animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }} exit={{ opacity: 0, y: -24, rotate: 3, scale: .96, transition: { duration: .25 } }}
              transition={{ duration: .55, ease: [.2, .8, .2, 1] }} className="relative h-full max-h-[64vh] w-full">
              <Link to={subj.href} className="group absolute inset-0 flex items-end justify-center lg:items-center" aria-label={`${subj.name}: ${subj.sub}`}>
                {!ready ? <span className="block h-full" style={{ aspectRatio: '4 / 5' }} /> : cutSrc ? (
                  <img src={cutSrc} alt={`${subj.name} pack`} fetchPriority={i === 0 ? "high" : "auto"} decoding="async" className="h-full w-auto max-w-full object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,.45)] transition-transform duration-700 group-hover:-translate-y-2 group-hover:rotate-[-1.5deg]" />
                ) : (
                  <span className="relative block h-full max-h-full overflow-hidden rounded-[28px] border border-white/30 bg-white/10 p-2 shadow-[0_40px_80px_-30px_rgba(0,0,0,.7)] backdrop-blur-xl transition-transform duration-700 group-hover:-translate-y-2" style={{ aspectRatio: '4 / 5' }}>
                    <img src={subj.opt || subj.img} alt={`${subj.name} pack`} onError={e => { const t = e.currentTarget; if (t.src.indexOf(subj.img) < 0) t.src = subj.img }} className="size-full rounded-[22px] object-cover" style={{ objectPosition: '50% 45%' }} />
                  </span>
                )}
                <span className="absolute bottom-3 left-1/2 w-max max-w-[92%] -translate-x-1/2 rounded-full border border-white/30 bg-ink/55 px-4 py-2 text-center text-[13px] font-semibold backdrop-blur-md lg:bottom-[8%] lg:left-auto lg:right-0 lg:translate-x-0">
                  {subj.name} <span className="font-normal text-white/80">· {subj.sub}</span>
                </span>
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Range switcher (interaction #1) */}
        <div className="flex items-center gap-3 lg:col-start-1">
          <span className="shrink-0 font-display text-sm font-bold tabular-nums text-white/85" aria-live="polite">{pad2(i + 1)} <span className="text-white/50">/ {pad2(RANGES.length)}</span></span>
          <div role="tablist" aria-label="Choose a range" className="flex flex-1 gap-1 rounded-full border border-white/20 bg-black/25 p-1 backdrop-blur-md sm:flex-none">
            {RANGES.map((x, n) => (
              <button key={x.key} role="tab" aria-selected={n === i} onClick={() => pick(n)}
                className={cn('relative flex-1 rounded-full px-2 py-2.5 text-[14px] font-semibold transition-colors sm:flex-none sm:px-5', n === i ? 'text-ink' : 'text-white/85 hover:text-white')}>
                {n === i && <motion.span layoutId="hero-pill" className="absolute inset-0 rounded-full bg-white" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <span className="relative">{x.label}</span>
              </button>
            ))}
          </div>
          <Link to={r.to} className="hidden items-center gap-1.5 text-sm font-semibold text-white/90 hover:text-white md:inline-flex">
            <span lang="te" className="font-telugu">{r.te}</span> <span className="text-white/60">({r.teRead})</span> <ArrowIcon />
          </Link>
        </div>
      </div>
      {/* progress line for the auto switcher */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 z-10 h-[3px] bg-white/10">
        <div className="h-full bg-harvest-500 transition-[width] duration-700" style={{ width: `${((i + 1) / RANGES.length) * 100}%` }} />
      </div>
    </section>
  )
}
