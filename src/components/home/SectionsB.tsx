import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { seeds, waLink } from '../../lib/data'
import { SectionHeading, Img, Reveal, Button, ArrowIcon, WhatsAppIcon, cn } from '../ui'
import { useVisible, useNear, prefersReduced, pad2, liteMedia } from './hooks'
import { opt, byCat, seedSheet } from './media'

/* 6. Field proof: stacked 3D deck with 01/14 */
export function FieldProof() {
  const items = byCat('Field Trials & Crop Health')
  const [i, setI] = useState(0)
  const [ref, vis] = useVisible<HTMLDivElement>(0.3)
  const hold = useRef(0)
  const n = items.length
  const go = (d: number) => setI(x => (x + d + n) % n)
  useEffect(() => {
    if (!vis || prefersReduced()) return
    let last = Date.now()
    const t = setInterval(() => {
      if (document.visibilityState !== 'visible') return
      const now = Date.now()
      if (now - hold.current < 2500 || now - last < 3000) return
      last = now; go(1)
    }, 200)
    return () => clearInterval(t)
  }, [vis, n])
  const touch = useRef<number | null>(null)
  const cur = items[i]
  return (
    <section aria-labelledby="proof-h" className="relative overflow-hidden py-20 sm:py-28">
      <div className="container-site grid items-center gap-12 lg:grid-cols-[.9fr_1.1fr]">
        <div>
          <SectionHeading eyebrow="Field proof" telugu="పొలంలో నిరూపణ" title={<span id="proof-h">Real fields.</span>} accent="Real farmers." lead="Trial plots and crop health checks across Telangana and Andhra Pradesh, photographed by our field teams." />
          <div className="mt-8 min-h-[104px] rounded-[22px] border border-black/[.06] bg-white p-5 shadow-[0_10px_30px_-20px_rgba(12,26,18,.3)]" aria-live="polite">
            <p className="font-display text-lg font-bold text-ink">{cur?.title}</p>
            <p className="mt-1 text-[15px] text-ink/70">{cur?.caption || cur?.description}</p>
          </div>
          <div className="mt-6 flex items-center gap-4">
            <span className="font-display text-lg font-extrabold tabular-nums">{pad2(i + 1)} <span className="text-ink/70">/ {pad2(n)}</span></span>
            <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-black/10"><span className="block h-full rounded-full bg-leaf-600 transition-[width] duration-500" style={{ width: `${((i + 1) / n) * 100}%` }} /></span>
            <button type="button" aria-label="Previous photo" onClick={() => { hold.current = Date.now(); go(-1) }} className="grid size-11 place-items-center rounded-full border border-black/10 bg-white"><ArrowIcon className="size-4 rotate-180" /></button>
            <button type="button" aria-label="Next photo" onClick={() => { hold.current = Date.now(); go(1) }} className="grid size-11 place-items-center rounded-full bg-ink text-white"><ArrowIcon className="size-4" /></button>
          </div>
        </div>
        <div ref={ref} className="relative mx-auto h-[min(118vw,560px)] w-full max-w-[460px] [perspective:1400px] sm:h-[600px]"
          onPointerEnter={() => { hold.current = Date.now() }}
          onTouchStart={e => { touch.current = e.touches[0].clientX; hold.current = Date.now() }}
          onTouchEnd={e => { if (touch.current === null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); touch.current = null }}>
          {items.map((g, k) => {
            const off = (k - i + n) % n
            const visible = off < 4
            return (
              <button key={g.id} type="button" tabIndex={off === 0 ? 0 : -1} aria-hidden={off !== 0} onClick={() => { hold.current = Date.now(); go(1) }}
                className="absolute inset-0 block overflow-hidden rounded-[28px] border-[6px] border-white bg-white text-left shadow-[0_30px_60px_-30px_rgba(12,26,18,.55)] transition-[transform,opacity] duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
                style={{ transform: `translate3d(${off * 18}px, ${off * -14}px, ${-off * 60}px) rotate(${off === 0 ? 0 : off % 2 ? 4 : -3}deg)`, opacity: visible ? 1 - off * .12 : 0, zIndex: n - off, pointerEvents: off === 0 ? 'auto' : 'none' }}>
                {Math.abs(off) < 4 || off > n - 2 ? <DeckPhoto url={g.imageUrl} alt={g.altText || g.title} /> : null}
                <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ink backdrop-blur">{pad2(k + 1)}</span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* 7. INDAS seeds fan */
export function SeedsFan() {
  const list = seeds.slice(0, 9)
  const [hover, setHover] = useState(Math.floor(list.length / 2))
  const mid = (list.length - 1) / 2
  return (
    <section aria-labelledby="seeds-h" className="relative overflow-hidden bg-gradient-to-b from-leaf-50 to-paper py-20 sm:py-28">
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="INDAS agri seeds" telugu="హైబ్రిడ్ విత్తనాలు" title={<span id="seeds-h">F1 hybrid</span>} accent="vegetable seeds." lead={`${seeds.length} varieties: chilli, okra, tomato, bitter gourd, cucumber and marigold.`} />
          <Button to="/seeds" variant="primary">All {seeds.length} seeds <ArrowIcon /></Button>
        </div>
      </div>
      {/* desktop fan */}
      <div className="container-site relative mt-6 hidden h-[470px] lg:block" onMouseLeave={() => setHover(Math.floor(list.length / 2))}>
        {list.map((s, k) => {
          const d = k - mid
          const act = k === hover
          return (
            <Link key={s.slug} to={`/seeds/${s.slug}`} onMouseEnter={() => setHover(k)} onFocus={() => setHover(k)}
              className="absolute bottom-16 left-1/2 w-[230px] origin-bottom overflow-hidden rounded-[24px] border-[5px] border-white bg-white shadow-[0_30px_60px_-30px_rgba(12,26,18,.6)] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
              style={{ transform: `translateX(calc(-50% + ${d * 118}px)) translateY(${act ? -46 : Math.abs(d) * 14}px) rotate(${act ? 0 : d * 5}deg) scale(${act ? 1.06 : 1})`, zIndex: act ? 50 : 20 - Math.abs(Math.round(d)) }}>
              <Img src={seedSheet(s.imageUrl)} alt={`${s.name} ${s.code}`} ratio="571/802" rounded={false} position="50% 0%" />
              <span className={cn('absolute inset-x-2 bottom-2 rounded-[16px] bg-white/95 p-3 backdrop-blur transition-opacity', act ? 'opacity-100' : 'opacity-0')}>
                <span lang="te" className="block font-telugu text-lg font-bold text-leaf-800">{s.categoryTelugu}</span>
                <span className="block text-sm font-semibold text-ink">{s.name} · {s.code}</span>
              </span>
            </Link>
          )
        })}
      </div>
      {/* mobile swipe */}
      <ol className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 lg:hidden">
        {seeds.map((s, k) => (
          <li key={s.slug} className="w-[64vw] max-w-[260px] shrink-0 snap-start">
            <Link to={`/seeds/${s.slug}`} className="block overflow-hidden rounded-[22px] border border-black/[.06] bg-white p-2 shadow-[0_14px_30px_-18px_rgba(12,26,18,.4)]">
              <Img src={seedSheet(s.imageUrl)} alt={`${s.name} ${s.code}`} ratio="571/700" position="50% 0%" className="rounded-[16px]" />
              <div className="px-1.5 pb-1.5 pt-3">
                <p className="flex justify-between text-xs font-bold text-ink/70"><span>{s.code}</span><span>{pad2(k + 1)} / {pad2(seeds.length)}</span></p>
                <p lang="te" className="mt-1 font-telugu text-lg font-bold text-leaf-800">{s.categoryTelugu}</p>
                <p className="text-sm font-semibold text-ink">{s.name}</p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

const CLIPS = [
  { src: '/video/seedling-timelapse.mp4', poster: '/video/seedling-timelapse.jpg' },
  { src: '/video/knc27w4jkld1rpzjjpfa.mp4', poster: '/media/indus-crop-hero-mobile.webp' },
]
/* 8. Video moment #2: reel frame, circle wipe (designed transition #2) */
export function VideoMoment() {
  const [ref, near] = useNear<HTMLElement>('600px')
  const wipe = useRef<HTMLDivElement>(null)
  const v = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!near || prefersReduced() || !wipe.current) return
    let ctx: { revert: () => void } | null = null
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      gsap.registerPlugin(ScrollTrigger)
      ;(window as unknown as { ScrollTrigger: unknown }).ScrollTrigger = ScrollTrigger
      ctx = gsap.context(() => {
        gsap.fromTo(wipe.current, { clipPath: 'circle(14% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', ease: 'none', scrollTrigger: { trigger: wipe.current, start: 'top 95%', end: 'top 25%', scrub: true } })
      })
    })
    return () => ctx?.revert()
  }, [near])
  useEffect(() => {
    const el = v.current; if (!near || !el) return
    if (prefersReduced() || liteMedia()) return // phones / slow data: poster only until the visitor taps play
    if (!el.src) el.src = CLIPS[0].src
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.play().then(() => setPlaying(true)).catch(() => {}); else { el.pause(); setPlaying(false) } }, { threshold: .35 })
    io.observe(el); return () => io.disconnect()
  }, [near])
  const [clip, setClip] = useState(0)
  const next = () => { const el = v.current; if (!el) return; const n = (clip + 1) % CLIPS.length; setClip(n); el.src = CLIPS[n].src; el.play().then(() => setPlaying(true)).catch(() => {}) }
  const toggle = () => { const el = v.current; if (!el) return; if (!el.getAttribute('src')) el.src = CLIPS[clip].src; if (el.paused) el.play().then(() => setPlaying(true)).catch(() => {}); else { el.pause(); setPlaying(false) } }
  return (
    <section ref={ref} aria-labelledby="video-h" className="relative py-10 sm:py-16">
      <div ref={wipe} className="relative mx-3 overflow-hidden rounded-[32px] bg-leaf-950 sm:mx-6" style={{ clipPath: prefersReduced() ? undefined : 'circle(14% at 50% 50%)' }}>
        <img src={opt('/images/gallery/indus-field-paddy-paidipalle-dense.jpg', 1600)} srcSet={`${opt('/images/gallery/indus-field-paddy-paidipalle-dense.jpg', 800)} 800w, ${opt('/images/gallery/indus-field-paddy-paidipalle-dense.jpg', 1600)} 1600w`} sizes="100vw" alt="" className="absolute inset-0 size-full object-cover opacity-35 lg:blur-[2px]" loading="lazy" decoding="async" />
        <div className="absolute inset-0 bg-gradient-to-br from-leaf-950/90 via-leaf-950/60 to-soil-800/70" />
        <div className="relative mx-auto grid max-w-[1200px] items-center gap-10 px-6 py-16 sm:px-10 sm:py-24 lg:grid-cols-[1fr_auto]">
          <div className="text-white">
            <SectionHeading tone="light" eyebrow="In the field" telugu="మా పొలాల నుండి" title={<span id="video-h">Watch the crop</span>} accent="grow." lead="From the first leaf to the final harvest." />
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/gallery" variant="gold">See the gallery <ArrowIcon /></Button>
              <Button href={waLink('Hello Indus Crop Care, I saw your field video. Please share product details.')} variant="light" icon={<WhatsAppIcon />}>Ask on WhatsApp</Button>
            </div>
          </div>
          <div className="relative mx-auto w-[min(68vw,300px)]">
            <div className="relative overflow-hidden rounded-[36px] border-[7px] border-white/90 bg-black shadow-[0_40px_80px_-30px_rgba(0,0,0,.8)]" style={{ aspectRatio: '9/16' }}>
              <video ref={v} muted playsInline preload="none" poster={CLIPS[0].poster} onEnded={next} onError={() => { if (clip === 0) next() }} className="absolute inset-0 size-full object-cover" aria-label="Crop growth video" />
              <div aria-hidden className="absolute inset-x-4 top-3 z-10 flex gap-1.5">{CLIPS.map((c, k) => <span key={c.src} className={cn('h-[3px] flex-1 rounded-full', k <= clip ? 'bg-white' : 'bg-white/35')} />)}</div>
              <button type="button" onClick={toggle} aria-label={playing ? 'Pause video' : 'Play video'} className="absolute bottom-4 left-4 grid size-12 place-items-center rounded-full bg-white/90 text-ink shadow-lg backdrop-blur">
                {playing ? <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden><rect x="6" y="5" width="4" height="14" rx="1.2" /><rect x="14" y="5" width="4" height="14" rx="1.2" /></svg>
                  : <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5z" /></svg>}
              </button>
              <span className="absolute right-4 top-6 rounded-full bg-black/40 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{pad2(clip + 1)} / {pad2(CLIPS.length)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* 9. Distribution network + stylised South-India map */
const STATES = [
  { id: 'MH', name: 'Maharashtra', d: 'M40 40 L210 20 L260 70 L250 150 L190 175 L120 170 L60 150 L30 100 Z', lx: 130, ly: 95 },
  { id: 'TS', name: 'Telangana', d: 'M250 150 L260 70 L330 80 L360 130 L330 190 L270 200 Z', lx: 300, ly: 140 },
  { id: 'AP', name: 'Andhra Pradesh', d: 'M330 190 L360 130 L400 150 L420 200 L380 260 L320 300 L270 290 L280 230 L270 200 Z', lx: 345, ly: 225 },
  { id: 'KA', name: 'Karnataka', d: 'M120 170 L190 175 L250 150 L270 200 L280 230 L270 290 L230 330 L180 320 L150 260 Z', lx: 205, ly: 245 },
  { id: 'TN', name: 'Tamil Nadu', d: 'M230 330 L270 290 L320 300 L330 360 L300 430 L260 450 L235 400 Z', lx: 280, ly: 370 },
]
export function Network() {
  const dealers = byCat('Distribution Network')
  const [on, setOn] = useState('TS')
  return (
    <section aria-labelledby="net-h" className="relative overflow-hidden py-20 sm:py-28">
      <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <div className="lg:sticky lg:top-[120px]">
          <SectionHeading eyebrow="Distribution network" telugu="మా డీలర్ నెట్‌వర్క్" title={<span id="net-h">Close to every</span>} accent="village." lead="Dealers, counters and logistics across five states, so Indus products reach the farm in time." />
          <div className="relative mt-10">
            <svg viewBox="0 0 440 470" className="mx-auto w-full max-w-[420px]" role="img" aria-label="Stylised map: Telangana, Andhra Pradesh, Karnataka, Maharashtra and Tamil Nadu">
              <defs><filter id="mapsh" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#0b3d27" floodOpacity=".2" /></filter></defs>
              <g filter="url(#mapsh)" strokeLinejoin="round">
                {STATES.map(s => (
                  <path key={s.id} d={s.d} tabIndex={0} role="button" aria-label={s.name} onMouseEnter={() => setOn(s.id)} onFocus={() => setOn(s.id)} onClick={() => setOn(s.id)}
                    fill={on === s.id ? '#1f6d42' : '#e3f4ea'} stroke="#fff" strokeWidth="4" className="cursor-pointer outline-none transition-[fill] duration-300" />
                ))}
              </g>
              {STATES.map(s => (
                <g key={s.id} pointerEvents="none">
                  <circle cx={s.lx} cy={s.ly - 16} r="5" fill={on === s.id ? '#f2b705' : '#00a658'} />
                  {on === s.id && <circle cx={s.lx} cy={s.ly - 16} r="5" fill="none" stroke="#f2b705" strokeWidth="2"><animate attributeName="r" from="5" to="18" dur="1.6s" repeatCount="indefinite" /><animate attributeName="opacity" from="1" to="0" dur="1.6s" repeatCount="indefinite" /></circle>}
                  <text x={s.lx} y={s.ly + 6} textAnchor="middle" fontSize="13" fontWeight="700" fill={on === s.id ? '#fff' : '#0b3d27'} fontFamily="Manrope, Inter, sans-serif">{s.name}</text>
                </g>
              ))}
            </svg>
            <p className="mt-2 text-center text-xs text-ink/70">Stylised map, not to scale.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {dealers.slice(0, 5).map((g, k) => (
            <Reveal key={g.id} delay={k * 70} className={cn(k === 0 && 'col-span-2')}>
              <figure className="group overflow-hidden rounded-[24px] border border-black/[.06] bg-white p-1.5 shadow-[0_14px_30px_-20px_rgba(12,26,18,.4)]">
                <Img src={opt(g.imageUrl, k === 0 ? 1600 : 800)} srcSet={k === 0 ? `${opt(g.imageUrl, 800)} 800w, ${opt(g.imageUrl, 1600)} 1600w` : undefined} sizes={k === 0 ? '(min-width: 1024px) 60vw, 100vw' : undefined} fallback={g.imageUrl} alt={g.altText || g.title} ratio={k === 0 ? '16/9' : '1/1'} className="rounded-[19px]" imgClassName="group-hover:scale-[1.04]" />
                <figcaption className="px-2 pb-2 pt-2 text-[13px] font-semibold leading-snug text-ink/75"><span className="line-clamp-2">{g.title}</span></figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Field-proof deck photo (QA BUG-05). Portrait photos fill the portrait card from the 1600 px copy; a landscape
 * photo is shown whole (contain) over a soft blurred copy of itself, so it is never cropped and blown up into blur. */
function DeckPhoto({ url, alt }: { url: string; alt: string }) {
  const [wide, setWide] = useState(false)
  const src = opt(url, 1600)
  const onLoad = (e: React.SyntheticEvent<HTMLImageElement>) => { const t = e.currentTarget; if (t.naturalWidth > t.naturalHeight * 1.05) setWide(true) }
  const onError = (e: React.SyntheticEvent<HTMLImageElement>) => { const t = e.currentTarget; if (!t.src.endsWith(url)) t.src = url }
  return (
    <span className="absolute inset-0 block overflow-hidden bg-leaf-950">
      {wide && <img src={src} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover opacity-70 blur-xl" decoding="async" />}
      <img src={src} alt={alt} onLoad={onLoad} onError={onError} loading="lazy" decoding="async"
        className={`absolute inset-0 size-full ${wide ? 'object-contain' : 'object-cover object-[50%_20%]'}`} />
    </span>
  )
}
