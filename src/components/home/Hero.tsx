import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, animate } from 'motion/react'
import { Link } from 'react-router-dom'
import { products, waLink, groupOf } from '../../lib/data'
import { Button, WhatsAppIcon, ArrowIcon, cn } from '../ui'
import { onIntroDone, onIntroPortal, introPortal } from '../layout/intro-state'
import { useCutoutsState, prefersReduced, pad2 } from './hooks'

type Range = { key: string; label: string; te: string; teRead: string; group?: string; ghost: string; slug: string; kind: 'product' | 'seed'; to: string; tint: string }
const RANGES: Range[] = [
  { key: 'protect', label: 'Protect', te: 'రక్షణ', teRead: 'Rakshana', group: 'Insecticides', ghost: 'PROTECT', slug: 'indus-abola', kind: 'product', to: '/products?group=Insecticides', tint: 'rgba(0,120,70,.22)' },
  { key: 'nourish', label: 'Nourish', te: 'పోషణ', teRead: 'Poshana', group: 'Water-Soluble Fertilizers', ghost: 'NOURISH', slug: 'indus-00-00-50', kind: 'product', to: '/products?group=Water-Soluble%20Fertilizers', tint: 'rgba(242,183,5,.2)' },
  { key: 'bio', label: 'Bio', te: 'జీవ', teRead: 'Jeeva', group: 'Biofertilizers', ghost: 'BIO', slug: 'indus-echo-root', kind: 'product', to: '/products?group=Biofertilizers', tint: 'rgba(125,217,111,.2)' },
  { key: 'seeds', label: 'Seeds', te: 'విత్తనం', teRead: 'Vithanam', ghost: 'GROW', slug: 'seeds', kind: 'seed', to: '/seeds', tint: 'rgba(255,106,61,.18)' },
]
const SEED_IMG = '/media/ai/chilli-harvest-900.webp'

function subjectOf(r: Range) {
  if (r.kind === 'seed') return { name: 'INDAS F1 Hybrid Seeds', sub: 'Chilli, okra, tomato and more', slug: 'seeds', href: '/seeds', img: SEED_IMG }
  const p = products.find(x => x.slug === r.slug) ?? products.find(x => groupOf(x.category) === r.group) ?? products[0]
  return { name: p.name, sub: p.category, slug: p.slug, href: `/products/${p.slug}`, img: p.imageUrl ?? '' }
}

const LEAF = 'M2 30C2 13 14 2 32 2c0 18-12 30-30 28z'
const FLOATS = [
  { x: '90%', y: '15%', s: 22, d: 0.5, r: 30, blur: 0, kind: 'drop' },
  { x: '56%', y: '18%', s: 18, d: 0.3, r: 0, blur: 1.5, kind: 'drop', desk: true },
  { x: '95%', y: '90%', s: 60, d: 0.9, r: 120, blur: 3, kind: 'leaf', desk: true },
  { x: '-3%', y: '58%', s: 80, d: 1.1, r: 200, blur: 5, kind: 'leaf', desk: true },
  { x: '47%', y: '86%', s: 22, d: 0.7, r: 0, blur: 2, kind: 'drop', desk: true },
]

export default function Hero() {
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(true)
  const [videoOn, setVideoOn] = useState(false)
  const [cam, setCam] = useState(introPortal())
  const [drops, setDrops] = useState(0)
  const { map: cut, ready } = useCutoutsState()
  const r = RANGES[i]
  const subj = subjectOf(r)
  const cutSrc = cut[subj.slug]
  const root = useRef<HTMLElement>(null)
  const vid = useRef<HTMLVideoElement>(null)

  // camera settles in sync with the intro's portal; the drone video starts after the intro
  useEffect(() => onIntroPortal(() => setCam(true)), [])
  useEffect(() => onIntroDone(() => { if (!prefersReduced()) setTimeout(() => setVideoOn(true), 200) }), [])
  useEffect(() => {
    const v = vid.current; if (!videoOn || !v) return
    v.src = matchMedia('(max-width: 767px)').matches ? '/video/v2-hero-540.mp4' : '/video/v2-hero.mp4'
    v.play().catch(() => { /* autoplay blocked or missing: the still stays */ })
  }, [videoOn])
  const [playing, setPlaying] = useState(false)

  // preload all four range subjects
  useEffect(() => {
    if (!ready) return
    RANGES.forEach(rg => { const sj = subjectOf(rg); const src = cut[sj.slug] || sj.img; if (src) { const im = new Image(); im.decoding = 'async'; im.src = src } })
  }, [ready, cut])

  // auto-advance until the visitor picks a range
  useEffect(() => {
    if (!auto || prefersReduced()) return
    const t = setInterval(() => { if (!document.hidden && scrollY < innerHeight) go(1, false) }, 5600)
    return () => clearInterval(t)
  }, [auto]) // eslint-disable-line react-hooks/exhaustive-deps

  // parallax depth: pointer + scroll
  useEffect(() => {
    const el = root.current; if (!el || prefersReduced()) return
    let mx = 0, my = 0, raf = 0
    const layers = Array.from(el.querySelectorAll<HTMLElement>('[data-depth]'))
    const draw = () => {
      raf = 0
      const sy = Math.min(scrollY, innerHeight)
      layers.forEach(l => { const d = parseFloat(l.dataset.depth || '0'); l.style.transform = `translate3d(${mx * d * 24}px, ${my * d * 16 - sy * d * 0.35}px, 0)` })
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(draw) }
    const pm = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; req() }
    addEventListener('pointermove', pm, { passive: true }); addEventListener('scroll', req, { passive: true })
    return () => { removeEventListener('pointermove', pm); removeEventListener('scroll', req); if (raf) cancelAnimationFrame(raf) }
  }, [])

  const go = (step: number, user = true) => { if (user) setAuto(false); setI(n => (n + step + RANGES.length) % RANGES.length); setDrops(d => d + 1) }
  const pick = (n: number) => { setAuto(false); if (n !== i) { setI(n); setDrops(d => d + 1) } }

  // drag / swipe on the product: 3D tilt + sheen, horizontal swipe changes the range
  const rot = useMotionValue(0)
  const rotS = useSpring(rot, { stiffness: 260, damping: 18 })
  const sheenX = useTransform(rotS, [-28, 28], ['120%', '-20%'])
  const sheenO = useTransform(rotS, v => Math.min(.55, Math.abs(v) / 40))
  const drag = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null)
  const onDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false } }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (!d.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { d.moved = true; try { (e.currentTarget as HTMLElement).setPointerCapture(d.id) } catch { /* ignore */ } }
    if (d.moved) rot.set(Math.max(-28, Math.min(28, dx / 4)))
  }
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current; drag.current = null; if (!d) return
    const dx = e.clientX - d.x
    if (d.moved) { e.preventDefault(); if (Math.abs(dx) > 70) go(dx < 0 ? 1 : -1) }
    animate(rot, 0, { type: 'spring', stiffness: 220, damping: 14 })
  }
  const clickGuard = (e: React.MouseEvent) => { if (Math.abs(rot.get()) > 2) e.preventDefault() }

  return (
    <section ref={root} aria-label="Indus Crop Care" className="hx relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-leaf-950 text-white">
      {/* L0: aerial field (still -> drone video), camera settles when the intro portal opens */}
      <div className="absolute inset-0 -z-20" data-depth="0.12">
        <div className="absolute inset-0 transition-transform duration-[1600ms] ease-[cubic-bezier(.2,.75,.15,1)]" style={{ transform: cam ? 'scale(1)' : 'scale(1.22)' }}>
          <div className={cn('absolute inset-0', !playing && 'hx-kb')}>
            <picture>
              <source media="(max-width: 767px)" srcSet="/media/v2/aerial-field-900.webp" />
              <img src="/media/v2/aerial-field-1920.webp" alt="" className="absolute inset-0 size-full object-cover object-[38%_50%]" fetchPriority="high" />
            </picture>
            <video ref={vid} muted playsInline loop preload="none" aria-hidden="true" onPlaying={() => setPlaying(true)}
              className={cn('absolute inset-0 size-full object-cover object-[38%_50%] transition-opacity duration-1000', playing ? 'opacity-100' : 'opacity-0')} />
          </div>
        </div>
      </div>
      {/* warm grade + per-range tint + text-safe darkening (only where text sits) */}
      <div className="absolute inset-0 -z-10 mix-blend-soft-light transition-colors duration-1000" style={{ background: r.tint }} />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,30,18,.72)_0%,rgba(8,30,18,.35)_34%,rgba(8,30,18,.05)_52%,rgba(8,30,18,.55)_100%)] md:bg-[linear-gradient(180deg,rgba(8,30,18,.55)_0%,rgba(8,30,18,.12)_30%,rgba(8,30,18,0)_55%,rgba(8,30,18,.6)_100%)]" />
      <div className="absolute inset-0 -z-10 hidden md:block bg-[radial-gradient(70%_70%_at_12%_78%,rgba(6,26,16,.78)_0%,rgba(6,26,16,.4)_45%,transparent_75%)]" />

      {/* Ghost word: full width, sits just above the pack so nothing hides it */}
      <div aria-hidden className="hx-ghost pointer-events-none -z-10" data-depth="0.3">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={r.ghost} initial={{ opacity: 0, y: 30, letterSpacing: '0.02em' }} animate={{ opacity: 1, y: 0, letterSpacing: '-0.045em' }} exit={{ opacity: 0, y: -20 }} transition={{ duration: .6, ease: [.2, .8, .2, 1] }}
            className="inline-block select-none font-display font-extrabold text-white/[.16] [-webkit-text-stroke:1.5px_rgba(255,255,255,.42)]">
            {r.ghost}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Stage: soil plinth + product standing on it */}
      <div className="hx-stage" data-depth="0.45">
        <div aria-hidden className="hx-plinth"><img src="/media/v2/soil-plinth-900.webp" srcSet="/media/v2/soil-plinth-900.webp 900w, /media/v2/soil-plinth-1920.webp 1920w" sizes="(min-width: 768px) 40vw, 80vw" alt="" decoding="async" /></div>
        {/* golden rim light on the plinth top */}
        <div aria-hidden className="absolute left-1/2 h-[calc(var(--W)*.16)] w-[calc(var(--W)*.75)] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,196,92,.35),transparent)] mix-blend-screen" style={{ bottom: 'calc(var(--contact) - var(--W) * .05)' }} />
        {/* contact shadow */}
        <div aria-hidden className="absolute left-1/2 h-[calc(var(--W)*.07)] w-[calc(var(--W)*.42)] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(20,10,4,.75),transparent)]" style={{ bottom: 'calc(var(--contact) - var(--W) * .03)' }} />

        <div className="hx-subject touch-pan-y select-none" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={subj.slug} className="relative flex h-full w-full items-end justify-center"
              initial={{ y: '-38%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-14%', opacity: 0, transition: { duration: .22 } }}
              transition={{ y: { type: 'spring', stiffness: 380, damping: 22, mass: .9 }, opacity: { duration: .2 } }}>
              <motion.div style={{ rotateY: rotS }} className="relative flex h-full w-full items-end justify-center [transform-style:preserve-3d]">
                <Link to={subj.href} onClick={clickGuard} draggable={false} className="relative flex h-full max-w-full items-end justify-center rounded-[24px]" aria-label={`${subj.name}: ${subj.sub}`}>
                  {r.kind === 'seed' ? (
                    <span className="relative block h-[92%] overflow-hidden rounded-[26px] border border-white/50 bg-white/15 p-1.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,.7),0_0_0_1px_rgba(255,255,255,.12)] backdrop-blur-md" style={{ aspectRatio: '4 / 5' }}>
                      <img src={SEED_IMG} alt="Ripe red chilli harvest from INDAS F1 hybrid seeds" draggable={false} className="size-full rounded-[20px] object-cover" />
                      <span className="absolute inset-x-3 bottom-3 rounded-[16px] bg-ink/65 px-3 py-2 text-center backdrop-blur-md">
                        <span className="block font-display text-[13px] font-extrabold tracking-wide sm:text-sm">INDAS F1 HYBRID SEEDS</span>
                        <span lang="te" className="block font-telugu text-[12px] text-white/85">విత్తనం నుండి పంట వరకు</span>
                      </span>
                    </span>
                  ) : !ready ? <span className="block h-full" style={{ aspectRatio: '3 / 4' }} /> : (
                    <span className="relative block h-full">
                      <img src={cutSrc || subj.img} alt={`${subj.name} pack`} draggable={false} fetchPriority={i === 0 ? 'high' : 'auto'} decoding="async"
                        className={cn('h-full w-auto max-w-[calc(var(--W)*.9)] object-contain object-bottom drop-shadow-[0_18px_22px_rgba(0,0,0,.45)]', !cutSrc && 'rounded-[22px]')} />
                      {cutSrc && (
                        <motion.span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,.9)_50%,transparent_65%)] bg-[length:220%_100%] mix-blend-overlay"
                          style={{ backgroundPositionX: sheenX, opacity: sheenO, WebkitMaskImage: `url(${cutSrc})`, maskImage: `url(${cutSrc})`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskPosition: 'center bottom', maskPosition: 'center bottom' }} />
                      )}
                    </span>
                  )}
                </Link>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
        {/* front lip of the plinth: the pack's base sits INTO the soil */}
        <div aria-hidden className="hx-plinth hx-plinth-front"><img src="/media/v2/soil-plinth-900.webp" srcSet="/media/v2/soil-plinth-900.webp 900w, /media/v2/soil-plinth-1920.webp 1920w" sizes="(min-width: 768px) 40vw, 80vw" alt="" decoding="async" /></div>
        {/* dust puff on every landing */}
        {drops > 0 && <span key={drops} aria-hidden className="hx-dust pointer-events-none absolute left-1/2 h-[calc(var(--W)*.12)] w-[calc(var(--W)*.6)] rounded-[50%] bg-[radial-gradient(closest-side,rgba(150,105,60,.65),rgba(150,105,60,.25)_60%,transparent)] blur-[2px]" style={{ bottom: 'calc(var(--contact) - var(--W) * .02)', animationDelay: '.18s', opacity: 0 }} />}

        {/* rotating micro badge */}
        <div aria-hidden className="hx-badge pointer-events-none size-[72px] md:size-[104px]">
          <svg viewBox="0 0 100 100" className="icc-spin absolute inset-0 size-full">
            <defs><path id="hx-circ" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" /></defs>
            <circle cx="50" cy="50" r="49" fill="rgba(8,30,18,.55)" stroke="rgba(255,255,255,.35)" />
            <text fill="#fff" fontSize="10.4" fontWeight="700" letterSpacing="1.6" fontFamily="Manrope, Inter, sans-serif"><textPath href="#hx-circ">SINCE 2009 · ISO 9001:2015 · INDUS ·</textPath></text>
          </svg>
          <img src="/images/branding/indus/indus-emblem-transparent.png" alt="" className="absolute left-1/2 top-1/2 size-[44%] -translate-x-1/2 -translate-y-1/2 object-contain" />
        </div>
        {/* product name (desktop) */}
        <Link to={subj.href} className="hx-label hidden w-max max-w-[240px] items-center gap-2 rounded-full border border-white/30 bg-ink/50 px-4 py-2 text-[13px] font-semibold backdrop-blur-md transition-colors hover:bg-ink/70 lg:inline-flex">
          <span className="truncate">{subj.name}</span><ArrowIcon />
        </Link>
      </div>

      {/* Floating dew + leaves (depth blur) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-20">
        {FLOATS.map((f, k) => (
          <div key={k} data-depth={f.d} className={cn('absolute', 'desk' in f && f.desk && 'hidden lg:block')} style={{ left: f.x, top: f.y, filter: f.blur ? `blur(${f.blur}px)` : undefined }}>
            <div className="icc-float" style={{ ['--r' as string]: `${f.r}deg`, ['--fd' as string]: `${6 + k}s` }}>
              {f.kind === 'leaf'
                ? <svg width={f.s} height={f.s} viewBox="0 0 34 34"><path d={LEAF} fill={k % 2 ? '#2d9a5c' : '#4caf50'} opacity=".9" /><path d="M4 30 30 4" stroke="#0b3d27" strokeWidth="1.2" opacity=".5" /></svg>
                : <svg width={f.s} height={f.s * 1.3} viewBox="0 0 20 26"><defs><radialGradient id={`hd${k}`} cx="35%" cy="40%" r="70%"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".5" stopColor="#fff1cf" stopOpacity=".5" /><stop offset="1" stopColor="#f2b705" stopOpacity=".35" /></radialGradient></defs><path d="M10 1s9 10 9 15.5A9 9 0 0 1 1 16.5C1 11 10 1 10 1z" fill={`url(#hd${k})`} stroke="#fff" strokeOpacity=".6" /></svg>}
            </div>
          </div>
        ))}
      </div>

      {/* Copy */}
      <div className="hx-copy z-10">
        <motion.h1 initial={false} animate={cam ? { y: 0 } : { y: 26 }} transition={{ duration: 1.1, ease: [.2, .8, .2, 1] }}
          className="font-display text-[clamp(2.5rem,5.6vw,6rem)] font-extrabold leading-[.98] tracking-[-0.045em] text-balance [text-shadow:0_2px_30px_rgba(0,0,0,.35)]">
          <span className="block">Advancing</span><span className="block">Crop Health.</span><span className="block">Growing <span className="text-harvest-500">Tomorrow.</span></span>
        </motion.h1>
        <p lang="te" className="mt-2.5 font-telugu text-[clamp(1rem,1.7vw,1.45rem)] font-semibold text-white/95 md:mt-5">రైతన్నకు భరోసా.. ఇండస్ ఉత్పాదనలు</p>
        <div className="mt-3.5 flex gap-2 md:mt-7 md:gap-3">
          <Button to="/products" variant="gold" size="lg" className="h-11! px-4 text-[14px] md:h-14! md:px-7 md:text-base">Explore products <ArrowIcon /></Button>
          <Button href={waLink('Hello Indus Crop Care, I would like product advice for my crop.')} variant="light" size="lg" className="h-11! px-4 text-[14px] md:h-14! md:px-7 md:text-base" icon={<WhatsAppIcon />}>WhatsApp</Button>
        </div>
      </div>

      {/* Range chips + counter + dots */}
      <div className="absolute inset-x-3 bottom-3 z-10 flex items-center gap-2 md:inset-x-auto md:bottom-[4.5svh] md:left-[max(5vw,calc((100vw-1320px)/2+32px))] md:gap-4">
        <div className="hidden shrink-0 flex-col items-start gap-1.5 md:flex">
          <span className="font-display text-sm font-bold tabular-nums text-white/90" aria-live="polite">{pad2(i + 1)} <span className="text-white/55">/ {pad2(RANGES.length)}</span></span>
          <span className="flex gap-1.5" aria-hidden>{RANGES.map((_, n) => <span key={n} className={cn('h-1.5 rounded-full transition-all duration-500', n === i ? 'w-5 bg-harvest-500' : 'w-1.5 bg-white/45')} />)}</span>
        </div>
        <div role="tablist" aria-label="Choose a range" className="flex flex-1 gap-1 rounded-full border border-white/20 bg-black/35 p-1 backdrop-blur-md md:flex-none">
          {RANGES.map((x, n) => (
            <button key={x.key} role="tab" aria-selected={n === i} onClick={() => pick(n)}
              className={cn('relative flex flex-1 flex-col items-center rounded-full px-1.5 py-1 leading-tight transition-colors md:flex-none md:flex-row md:gap-2 md:px-4 md:py-2.5', n === i ? 'text-ink' : 'text-white/90 hover:text-white')}>
              {n === i && <motion.span layoutId="hero-pill" className="absolute inset-0 rounded-full bg-white" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <span className="relative text-[13px] font-bold md:text-[14px]">{x.label}</span>
              <span lang="te" className={cn('relative font-telugu text-[11px] md:text-[13px]', n === i ? 'text-leaf-700' : 'text-white/70')}>{x.te}</span>
            </button>
          ))}
        </div>
        <span className="font-display text-[12px] font-bold tabular-nums text-white/85 md:hidden" aria-hidden>{pad2(i + 1)}/{pad2(RANGES.length)}</span>
      </div>
    </section>
  )
}
