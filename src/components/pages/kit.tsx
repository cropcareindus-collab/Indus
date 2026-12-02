import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type CSSProperties, type ElementType } from 'react'
import { Link } from 'react-router-dom'
import './pages.css'

/** Fades + lifts children in when they scroll into view (static under reduced motion). */
export function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: ElementType }) {
  const ref = useRef<HTMLElement>(null)
  const [inView, setIn] = useState<'0' | 'now' | '1'>('0')
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    // first viewport: visible at first paint; below the fold: 450 ms fade-up, 1.2 s safety
    if (typeof IntersectionObserver === 'undefined' || el.getBoundingClientRect().top < innerHeight) { setIn('now'); return }
    const show = () => { setIn('1'); io.disconnect(); clearTimeout(t) }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) show() }, { rootMargin: '0px 0px 15% 0px', threshold: 0 })
    const t = window.setTimeout(show, 1200)
    io.observe(el)
    return () => { io.disconnect(); clearTimeout(t) }
  }, [])
  return (
    <Tag ref={ref} className={`pg-reveal ${className}`} data-in={inView} style={{ '--d': `${Math.min(delay / 2, 180)}ms` } as CSSProperties}>
      {children}
    </Tag>
  )
}

export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] ${light ? 'bg-white/12 text-white ring-1 ring-white/25 backdrop-blur-md' : 'bg-leaf-100 text-leaf-800'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${light ? 'bg-harvest-500' : 'bg-leaf-500'}`} aria-hidden />
      {children}
    </span>
  )
}

export type Crumb = { name: string; path: string }
export function Crumbs({ items, light = false }: { items: Crumb[]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className={`flex flex-wrap items-center gap-1.5 text-[13px] font-medium ${light ? 'text-white/80' : 'text-ink/60'}`}>
        {items.map((c, i) => (
          <li key={c.path} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <span aria-hidden className="opacity-60">/</span>}
            {i < items.length - 1
              ? <Link to={c.path} className={`rounded-full hover:underline ${light ? 'hover:text-white' : 'hover:text-leaf-700'}`}>{c.name}</Link>
              : <span aria-current="page" className={`truncate ${light ? 'text-white' : 'text-ink'}`}>{c.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

type PillProps = { to?: string; href?: string; children: ReactNode; variant?: 'primary' | 'gold' | 'ghost' | 'light' | 'outline'; className?: string; external?: boolean; onClick?: () => void; type?: 'button' | 'submit' }
const pillBase = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-all duration-300 active:scale-[0.97] focus-visible:outline-offset-4'
const pillVariants = {
  primary: 'bg-leaf-700 text-white shadow-[0_10px_24px_-10px_rgba(31,109,66,.7)] hover:bg-leaf-800 hover:-translate-y-0.5',
  gold: 'bg-harvest-500 text-ink shadow-[0_10px_24px_-10px_rgba(242,183,5,.8)] hover:bg-[#ffc81f] hover:-translate-y-0.5',
  ghost: 'bg-white/12 text-white ring-1 ring-white/35 backdrop-blur-md hover:bg-white/22',
  light: 'bg-white text-ink shadow-[0_8px_22px_-10px_rgba(12,26,18,.35)] hover:-translate-y-0.5',
  outline: 'bg-white text-leaf-800 ring-1 ring-leaf-700/25 hover:ring-leaf-700/60 hover:bg-leaf-50',
}
export function Pill({ to, href, children, variant = 'primary', className = '', external, onClick, type = 'button' }: PillProps) {
  const cls = `${pillBase} ${pillVariants[variant]} ${className}`
  if (to) return <Link to={to} className={cls}>{children}</Link>
  if (href) return <a href={href} className={cls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>
  return <button type={type} onClick={onClick} className={cls}>{children}</button>
}

export const WaIcon = ({ className = 'h-5 w-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91A9.86 9.86 0 0 0 12.04 2Zm5.8 14.02c-.24.68-1.42 1.3-1.95 1.35-.5.05-1.12.07-1.81-.11-.42-.13-.95-.31-1.64-.6-2.88-1.25-4.76-4.15-4.9-4.34-.14-.19-1.17-1.56-1.17-2.97s.74-2.11 1-2.4c.26-.28.57-.35.76-.35h.55c.18 0 .42-.07.65.5.24.58.81 2 .88 2.14.07.14.12.31.02.5-.1.19-.14.31-.28.48l-.43.5c-.14.14-.29.3-.12.58.17.28.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.29 1.41.29.14.45.12.62-.07.17-.19.71-.83.9-1.12.19-.28.38-.24.64-.14.26.09 1.66.78 1.94.92.29.14.48.21.55.33.07.12.07.68-.17 1.36Z" /></svg>
)
export const Arrow = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 10h12M11 5l5 5-5 5" /></svg>
)
export const Leaf = ({ className = '', style }: { className?: string; style?: CSSProperties }) => (
  <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden>
    <path d="M58 6C30 4 8 18 8 42c0 6 2 11 5 16 3-14 12-27 27-36-12 11-19 23-22 37 4 1 8 1 11 0C51 54 60 32 58 6Z" fill="currentColor" />
  </svg>
)

/** Portrait phone crop of a page-hero photo (540 px wide), when one exists. Keep in sync with scripts/prerender.mjs. */
export const heroMobile = (image: string) => /^\/media\/v2\/(crops\/[a-z]+|aerial-field|gallery-hero)-(1600|1920)\.webp$/.test(image) ? image.replace(/-(1600|1920)\.webp$/, '-m.webp') : undefined

/** v2 cinematic inner-page hero: full-bleed real-look scene (optional drone video), warm golden grade,
 * outlined ghost word fully visible, big Manrope headline with a gold accent. */
export function PageHero({ image, ghost, eyebrow, title, accent, sub, crumbs, children, aside, imgPos = 'center', video, bg }: {
  image: string; ghost: string; eyebrow: string; title: string; accent: string; sub?: ReactNode; crumbs: Crumb[]; children?: ReactNode; aside?: ReactNode; imgPos?: string; video?: string; bg?: ReactNode
}) {
  const vid = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const v = vid.current
    if (!video || !v || matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(max-width: 767px)').matches) return
    const t = setTimeout(() => { v.src = video; v.play().catch(() => { /* still image stays */ }) }, 600)
    return () => clearTimeout(t)
  }, [video])
  const set = image.endsWith('-1920.webp') ? `${image.replace('-1920.webp', '-900.webp')} 900w, ${image} 1920w`
    : image.endsWith('-1600.webp') ? `${image.replace('-1600.webp', '-800.webp')} 800w, ${image} 1600w` : undefined
  // portrait 540x960 crop for phones (same file the prerendered shell shows first)
  const mob = heroMobile(image)
  return (
    <section className="relative isolate flex min-h-[620px] flex-col justify-end overflow-hidden rounded-b-[36px] pt-[calc(96px+15vw)] md:pt-0 bg-leaf-950 text-white md:min-h-[700px] md:rounded-b-[56px] lg:h-[92svh] lg:max-h-[960px]">
      {bg ? <div className="absolute inset-0 -z-20">{bg}</div> : <div className="absolute inset-0 -z-20 overflow-hidden">
        <div className={playing ? 'absolute inset-0' : 'pg-kenburns absolute inset-0'}>
          <picture>
            {mob && <source media="(max-aspect-ratio: 1/1)" srcSet={mob} />}
            <img src={image} alt="" className="h-full w-full object-cover" style={{ objectPosition: mob ? undefined : imgPos }} fetchPriority="high" {...(set ? { srcSet: set, sizes: mob ? '100vw' : '(max-aspect-ratio: 1/1) 250vw, 100vw' } : {})} />
          </picture>
          {video && <video ref={vid} muted playsInline loop preload="none" aria-hidden="true" onPlaying={() => setPlaying(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${playing ? 'opacity-100' : 'opacity-0'}`} style={{ objectPosition: imgPos }} />}
        </div>
      </div>}
      {bg ? <>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,30,18,.6)_0%,rgba(8,30,18,.1)_24%,transparent_40%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_25%,rgba(8,30,18,.88)_100%)] md:hidden" />
        <div aria-hidden className="absolute inset-0 -z-10 hidden bg-[radial-gradient(62%_85%_at_6%_82%,rgba(6,26,16,.82)_0%,rgba(6,26,16,.45)_48%,transparent_76%)] md:block" />
      </> : <>
      {/* warm golden-hour grade + text-safe darkening only where text sits */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(255,170,60,.22),transparent_45%)] mix-blend-soft-light" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,30,18,.62)_0%,rgba(8,30,18,.12)_26%,rgba(8,30,18,.18)_48%,rgba(8,30,18,.86)_100%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 hidden bg-[radial-gradient(70%_75%_at_10%_85%,rgba(6,26,16,.72)_0%,rgba(6,26,16,.3)_50%,transparent_78%)] md:block" />
      </>}
      <div aria-hidden className="pg-ghost absolute inset-x-0 top-[84px] -z-10 text-center text-[18vw] md:top-[15%] md:text-[15.5vw]">{ghost}</div>
      <Leaf className="pg-float pointer-events-none absolute right-[5%] top-[30%] -z-10 hidden h-12 w-12 text-leaf-500/60 blur-[1px] md:block" style={{ '--r': '-18deg' } as CSSProperties} />
      <div className="container-site grid items-end gap-8 pb-12 pt-36 md:pb-16 md:pt-32 lg:grid-cols-[1.3fr_1fr] lg:gap-10">
        {/* stage heroes carry a pack on the right: on tablets keep the copy clear of it */}
        <div className={bg ? 'min-w-0 md:max-w-[62%] lg:max-w-none' : 'min-w-0'}>
          <Crumbs items={crumbs} light />
          <div className="mt-5"><Eyebrow light>{eyebrow}</Eyebrow></div>
          <h1 className="mt-5 text-balance font-display text-[clamp(2.6rem,6.4vw,6rem)] font-extrabold leading-[.96] tracking-[-0.045em] [text-shadow:0_2px_30px_rgba(0,0,0,.35)]">
            {title} <span className="text-harvest-500">{accent}</span>
          </h1>
          {sub && <div className="mt-5 max-w-[580px] text-[17px] leading-relaxed text-white/90 md:text-[19px]">{sub}</div>}
          {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
        </div>
        {aside && <div className="min-w-0">{aside}</div>}
      </div>
    </section>
  )
}

export function SectionTitle({ eyebrow, title, accent, sub, center = false }: { eyebrow?: string; title: string; accent?: string; sub?: ReactNode; center?: boolean }) {
  return (
    <div className={center ? 'mx-auto max-w-[720px] text-center' : 'max-w-[720px]'}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="mt-4 font-display text-[34px] font-extrabold leading-[1.04] tracking-[-0.03em] text-ink md:text-[52px]">
        {title} {accent && <span className="text-leaf-700">{accent}</span>}
      </h2>
      {sub && <p className="mt-4 text-[17px] leading-relaxed text-ink/65">{sub}</p>}
    </div>
  )
}

/** Image with graceful fallback (never shows a broken icon). With srcSet, a failed WebP falls back to the plain src/fallback. */
export function SafeImg({ src, fallback, alt, className = '', style, loading = 'lazy', srcSet, sizes }: { src?: string; fallback?: string; alt: string; className?: string; style?: CSSProperties; loading?: 'lazy' | 'eager'; srcSet?: string; sizes?: string }) {
  const [s, setS] = useState(src || fallback || '')
  const [set, setSet] = useState(srcSet)
  useEffect(() => { setS(src || fallback || ''); setSet(srcSet) }, [src, fallback, srcSet])
  return <img src={s} srcSet={set} sizes={set ? sizes : undefined} alt={alt} className={className} style={style} loading={loading} decoding="async"
    onError={() => { if (set) setSet(undefined); if (fallback && s !== fallback) setS(fallback) }} />
}

export const pad2 = (n: number) => String(n).padStart(2, '0')
