import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { products, waLink, groupOf, site } from '../../lib/data'
import { useLive } from '../../lib/live'
import { heroText } from '../../lib/hero-text.mjs'
import { Button, WhatsAppIcon, ArrowIcon, cn } from '../ui'
import { onIntroDone, onIntroPortal, introPortal } from '../layout/intro-state'
import { useCutoutsState, prefersReduced, pad2, liteMedia } from './hooks'

type Range = { key: string; label: string; te: string; teRead: string; group?: string; slug: string; kind: 'product' | 'seed'; to: string }
const RANGES: Range[] = [
  { key: 'protect', label: 'Protect', te: 'రక్షణ', teRead: 'Rakshana', group: 'Insecticides', slug: 'indus-abola', kind: 'product', to: '/products?group=Insecticides' },
  { key: 'nourish', label: 'Nourish', te: 'పోషణ', teRead: 'Poshana', group: 'Water-Soluble Fertilizers', slug: 'indus-00-00-50', kind: 'product', to: '/products?group=Water-Soluble%20Fertilizers' },
  { key: 'bio', label: 'Bio', te: 'జీవ', teRead: 'Jeeva', group: 'Biofertilizers', slug: 'indus-echo-root', kind: 'product', to: '/products?group=Biofertilizers' },
]
const SEED_IMG = '/media/ai/chilli-harvest-900.webp'

function subjectOf(r: Range) {
  if (r.kind === 'seed') return { name: 'INDAS F1 Hybrid Seeds', sub: 'Chilli, okra, tomato and more', slug: 'seeds', href: '/seeds', img: SEED_IMG }
  const p = products.find(x => x.slug === r.slug) ?? products.find(x => groupOf(x.category) === r.group) ?? products[0]
  return { name: p.name, sub: p.category, slug: p.slug, href: `/products/${p.slug}`, img: p.imageUrl ?? '' }
}

/** Stage photos + where the bare-soil patch is (ax/ay = fraction of the image; ph = pack height as a fraction of the
 *  image height, i.e. a real 1 kg pack at that distance). wx/wy = where the patch should land on wide screens. */
const STAGE = {
  desk: { ar: 16 / 9, ax: .73, ay: .8, ph: .4, wx: .74, wy: .8 },
  mob: { ar: 1080 / 1918, ax: .5, ay: .79, ph: .3, wx: .5, wy: .79 },
}
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export default function Hero() {
  useLive() // re-render when admin-saved hero text lands
  const ht = heroText(site)
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(true)
  const [cam, setCam] = useState(introPortal())
  const [playing, setPlaying] = useState(false)
  const { map: cut, ready } = useCutoutsState()
  const r = RANGES[i]
  const first = useRef(i) // the first subject paints without a swap animation
  const subj = subjectOf(r)
  const cutSrc = cut[subj.slug]
  const root = useRef<HTMLElement>(null)
  const vid = useRef<HTMLVideoElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const chipsRef = useRef<HTMLDivElement>(null)

  // place the photo box so the soil patch lands in the free band (stacked) or at wx/wy (wide); never under copy or chips
  useLayoutEffect(() => {
    const sec = root.current, copy = copyRef.current, chips = chipsRef.current
    if (!sec || !copy || !chips) return
    const run = () => {
      const w = sec.clientWidth, h = sec.clientHeight
      const S = matchMedia('(max-aspect-ratio: 1/1)').matches ? STAGE.mob : STAGE.desk
      const wide = getComputedStyle(sec).display === 'block'
      const sr = sec.getBoundingClientRect(), cr = copy.getBoundingClientRect(), hr = chips.getBoundingClientRect()
      let BW = Math.max(w, h * S.ar), BH = BW / S.ar
      const freeTop = cr.bottom - sr.top + 10, freeBot = hr.top - sr.top - 6
      const ty = wide ? h * S.wy : freeBot - Math.min(40, h * .03), tx = wide ? w * S.wx : w / 2
      if (!wide && h - BH * (1 - S.ay) > ty) { BH = (h - ty) / (1 - S.ay); BW = BH * S.ar }
      const left = clamp(tx - S.ax * BW, w - BW, 0), top = clamp(ty - S.ay * BH, h - BH, 0)
      const ay = top + S.ay * BH
      let ph = S.ph * BH
      if (!wide) ph = Math.max(60, Math.min(ph, ay - freeTop))
      const st = sec.style
      st.setProperty('--bl', `${left}px`); st.setProperty('--bt', `${top}px`); st.setProperty('--bw', `${BW}px`); st.setProperty('--bh', `${BH}px`)
      st.setProperty('--ax', String(S.ax)); st.setProperty('--ay', String(S.ay)); st.setProperty('--ph', `${ph}px`)
      st.setProperty('--axp', `${S.ax * 100}%`); st.setProperty('--ayp', `${S.ay * 100}%`)
    }
    run()
    const ro = new ResizeObserver(run); ro.observe(sec); ro.observe(copy); ro.observe(chips)
    return () => ro.disconnect()
  }, [])

  // camera settles in sync with the intro's portal; an optional locked-camera clip of the same scene starts after the intro
  useEffect(() => onIntroPortal(() => setCam(true)), [])
  useEffect(() => onIntroDone(() => {
    const v = vid.current; if (!v || prefersReduced() || liteMedia()) return // phones / slow data keep the photo
    setTimeout(() => {
      v.src = matchMedia('(max-aspect-ratio: 1/1)').matches ? '/video/v2-stage-mobile.mp4' : '/video/v2-stage.mp4'
      v.play().catch(() => { /* missing or blocked: the photo stays */ })
    }, 200)
  }), [])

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

  // gentle scroll parallax of the whole photo (pack stays locked to the photo)
  useEffect(() => {
    const el = root.current; if (!el || prefersReduced()) return
    let raf = 0
    const layers = Array.from(el.querySelectorAll<HTMLElement>('[data-depth]'))
    const draw = () => { raf = 0; const sy = Math.min(scrollY, innerHeight); layers.forEach(l => { const d = parseFloat(l.dataset.depth || '0'); l.style.transform = `translate3d(0, ${sy * d}px, 0)` }) }
    const req = () => { if (!raf) raf = requestAnimationFrame(draw) }
    addEventListener('scroll', req, { passive: true })
    return () => { removeEventListener('scroll', req); if (raf) cancelAnimationFrame(raf) }
  }, [])

  const go = (step: number, user = true) => { if (user) setAuto(false); setI(n => (n + step + RANGES.length) % RANGES.length) }
  const pick = (n: number) => { setAuto(false); setI(n) }

  // drag / swipe on the pack: very subtle tilt (±8°), horizontal swipe changes the range
  // plain CSS (no motion library on the first-paint path): --rot drives rotateY and the rim light
  const rotRef = useRef(0)
  const tiltRef = useRef<HTMLDivElement>(null)
  const setRot = (deg: number, release = false) => {
    rotRef.current = deg; const el = tiltRef.current; if (!el) return
    el.style.transition = release ? 'transform .55s cubic-bezier(.3,1.4,.5,1)' : 'none'
    el.style.setProperty('--rot', String(deg))
  }
  const drag = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null)
  const onDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false } }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (!d.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { d.moved = true; try { (e.currentTarget as HTMLElement).setPointerCapture(d.id) } catch { /* ignore */ } }
    if (d.moved) setRot(Math.max(-8, Math.min(8, dx / 12)))
  }
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current; drag.current = null; if (!d) return
    const dx = e.clientX - d.x
    if (d.moved) { e.preventDefault(); if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1) }
    setRot(0, true)
  }
  const clickGuard = (e: React.MouseEvent) => { if (Math.abs(rotRef.current) > 1) e.preventDefault() }

  return (
    <section ref={root} aria-label="Indus Crop Care" className="hx relative isolate h-[100svh] overflow-hidden bg-[#2a1d10] text-white">
      {/* The scene: one product photograph (field-edge soil patch); the pack stands on the patch, locked to the photo */}
      <div className="hx-scene -z-20" data-depth="0.25">
        <div className="hx-drift absolute inset-0 transition-transform duration-[1600ms] ease-[cubic-bezier(.2,.75,.15,1)]" style={{ transform: cam ? 'scale(1)' : 'scale(1.12)' }}>
          <picture>
            <source media="(max-aspect-ratio: 1/1)" srcSet="/media/v2/stage-mobile-sm.webp 470w, /media/v2/stage-mobile-860.webp 860w, /media/v2/stage-mobile.webp 1080w" sizes="(max-width: 480px) 125vw, 100vw" />
            <img src="/media/v2/stage-desktop.webp" srcSet="/media/v2/stage-desktop-sm.webp 836w, /media/v2/stage-desktop.webp 1920w" sizes="110vw" alt="" className="absolute inset-0 size-full object-cover" fetchPriority="high" />
          </picture>
          <video ref={vid} muted playsInline loop preload="none" aria-hidden="true" onPlaying={() => setPlaying(true)}
            className={cn('absolute inset-0 size-full object-cover transition-opacity duration-1000', playing ? 'opacity-100' : 'opacity-0')} />

          {/* pack on the soil patch */}
          <div className="hx-pack touch-pan-y select-none" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            {/* contact shadow: sun from the right/back, so it falls front-left */}
            <div aria-hidden className="hx-shadow" />
            <div key={subj.slug} className={cn('relative flex h-full w-full items-end justify-center', i !== first.current && 'hx-swap')}>
                <div ref={tiltRef} className="hx-tilt relative flex h-full w-full items-end justify-center [transform-style:preserve-3d]">
                  <Link to={subj.href} onClick={clickGuard} draggable={false} className="relative flex h-full max-w-full items-end justify-center rounded-[18px]" aria-label={`${subj.name}: ${subj.sub}`}>
                    {r.kind === 'seed' ? (
                      <span className="hx-seedcard relative block h-[78%] overflow-hidden rounded-[22px] border border-white/60 bg-white/20 p-1.5 shadow-[0_24px_40px_-24px_rgba(20,10,0,.8)]" style={{ aspectRatio: '4 / 5' }}>
                        <img src={SEED_IMG} alt="Green chilli harvest from INDAS F1 hybrid seeds" draggable={false} className="size-full rounded-[17px] object-cover" />
                        <span className="absolute inset-x-2.5 bottom-2.5 rounded-[14px] bg-ink/65 px-2 py-1.5 text-center backdrop-blur-md">
                          <span className="block font-display text-[clamp(10px,1.1cqh,14px)] font-extrabold tracking-wide">INDAS F1 HYBRID SEEDS</span>
                        </span>
                      </span>
                    ) : !ready ? <span className="block h-full" style={{ aspectRatio: '3 / 4' }} /> : (
                      <span className="relative block h-full">
                        <img src={cutSrc || subj.img} alt={`${subj.name} pack`} draggable={false} fetchPriority={i === 0 ? 'high' : 'auto'} decoding="async"
                          className={cn('hx-packimg h-full w-auto max-w-none object-contain object-bottom', !cutSrc && 'rounded-[18px]')} />
                        {cutSrc && <>
                          {/* warm rim light on the right edge + ground occlusion at the base, both clipped to the pack */}
                          <span aria-hidden className="hx-rim" style={{ WebkitMaskImage: `url(${cutSrc})`, maskImage: `url(${cutSrc})` }} />
                          <span aria-hidden className="hx-ao" style={{ WebkitMaskImage: `url(${cutSrc})`, maskImage: `url(${cutSrc})` }} />
                        </>}
                      </span>
                    )}
                  </Link>
                </div>
              </div>
          </div>
        </div>
      </div>
      {/* text-safe darkening only where the copy and chips sit */}
      <div className="hx-grade pointer-events-none absolute inset-0 -z-10" />

      {/* Copy */}
      <div ref={copyRef} className="hx-copy">
        <h1 style={{ transform: cam ? 'none' : 'translate3d(0,22px,0)', transition: 'transform 1.1s cubic-bezier(.2,.8,.2,1)' }}
          className="hx-h1 font-display font-extrabold leading-[.98] tracking-[-0.045em] [text-shadow:0_2px_24px_rgba(0,0,0,.35)]">
          <span className="block">{ht.line1a}</span>{ht.line1b && <span className="block">{ht.line1b}</span>}<span className="block">{ht.lead && <>{ht.lead} </>}<span className="text-harvest-500">{ht.accent}</span></span>
        </h1>
        <p lang="te" className="hx-motto font-telugu font-semibold text-white/95 [text-shadow:0_1px_12px_rgba(0,0,0,.4)]">{ht.motto}</p>
        <div className="hx-ctas">
          <Button {...(ht.ctaLink.startsWith('/') ? { to: ht.ctaLink } : { href: ht.ctaLink })} variant="gold" size="lg" className="hx-cta">{ht.ctaText} <ArrowIcon className="hx-cta-arrow size-4 shrink-0" /></Button>
          <Button href={waLink('Hello Indus Crop Care, I would like product advice for my crop.')} variant="light" size="lg" className="hx-cta" ariaLabel={ht.waText} icon={<WhatsAppIcon className="size-5 shrink-0" />}><span className="hx-cta-label">{ht.waText}</span></Button>
        </div>
      </div>

      <div className="hx-spacer" aria-hidden />

      {/* Range chips + counter + dots + micro badge */}
      <div ref={chipsRef} className="hx-chips">
        <div className="hx-counter-wide shrink-0 flex-col items-start gap-1.5">
          <span className="font-display text-sm font-bold tabular-nums text-white/90" aria-live="polite">{pad2(i + 1)} <span className="text-white/55">/ {pad2(RANGES.length)}</span></span>
          <span className="flex gap-1.5" aria-hidden>{RANGES.map((_, n) => <span key={n} className={cn('h-1.5 rounded-full transition-all duration-500', n === i ? 'w-5 bg-harvest-500' : 'w-1.5 bg-white/45')} />)}</span>
        </div>
        <div role="tablist" aria-label="Choose a range" className="hx-tabs flex min-w-0 gap-1 rounded-full border border-white/20 bg-black/40 p-1 backdrop-blur-md">
          {RANGES.map((x, n) => (
            <button key={x.key} role="tab" aria-selected={n === i} onClick={() => pick(n)}
              className={cn('hx-tab relative flex min-w-0 flex-1 flex-col items-center justify-center rounded-full leading-tight transition-colors', n === i ? 'text-ink' : 'text-white/90 hover:text-white')}>
              <span aria-hidden className={cn('absolute inset-0 rounded-full bg-white transition-[opacity,transform] duration-300', n === i ? 'opacity-100 scale-100' : 'opacity-0 scale-90')} />
              <span className="relative text-[13px] font-bold sm:text-[14px]">{x.label}</span>
              <span lang="te" className={cn('relative font-telugu text-[11px] sm:text-[13px]', n === i ? 'text-leaf-700' : 'text-white/70')}>{x.te}</span>
            </button>
          ))}
        </div>
        <span className="hx-counter-narrow shrink-0 font-display text-[12px] font-bold tabular-nums text-white/85" aria-hidden>{pad2(i + 1)}/{pad2(RANGES.length)}</span>
        <div aria-hidden className="hx-badge pointer-events-none relative size-[64px] shrink-0">
          <svg viewBox="0 0 100 100" className="icc-spin absolute inset-0 size-full">
            <defs><path id="hx-circ" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" /></defs>
            <circle cx="50" cy="50" r="49" fill="rgba(8,30,18,.55)" stroke="rgba(255,255,255,.35)" />
            <text fill="#fff" fontSize="10.4" fontWeight="700" letterSpacing="1.6" fontFamily="Manrope, Inter, sans-serif"><textPath href="#hx-circ">SINCE 2009 · ISO 9001:2015 · INDUS ·</textPath></text>
          </svg>
          <img src="/images/branding/indus/indus-emblem-transparent.png" alt="" className="absolute left-1/2 top-1/2 size-[44%] -translate-x-1/2 -translate-y-1/2 object-contain" />
        </div>
      </div>
    </section>
  )
}
