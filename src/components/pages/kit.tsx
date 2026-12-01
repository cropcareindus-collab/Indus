import { useEffect, useRef, useState, type ReactNode, type CSSProperties, type ElementType } from 'react'
import { Link } from 'react-router-dom'
import './pages.css'

/** Fades + lifts children in when they scroll into view (static under reduced motion). */
export function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: ElementType }) {
  const ref = useRef<HTMLElement>(null)
  const [inView, setIn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') { setIn(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setIn(true); io.disconnect() } }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`pg-reveal ${className}`} data-in={inView ? '1' : '0'} style={{ '--d': `${delay}ms` } as CSSProperties}>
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

/** Cinematic inner-page hero: graded real photo, slow Ken Burns, giant ghost word, floating leaves, big type with one accent word. */
export function PageHero({ image, ghost, eyebrow, title, accent, sub, crumbs, children, aside, imgPos = 'center' }: {
  image: string; ghost: string; eyebrow: string; title: string; accent: string; sub?: ReactNode; crumbs: Crumb[]; children?: ReactNode; aside?: ReactNode; imgPos?: string
}) {
  return (
    <section className="relative isolate overflow-hidden rounded-b-[36px] bg-leaf-950 text-white md:rounded-b-[56px]">
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <img src={image} alt="" className="pg-kenburns h-full w-full object-cover" style={{ objectPosition: imgPos }} fetchPriority="high"
          {...(image.endsWith('-1920.webp') ? { srcSet: `${image.replace('-1920.webp', '-900.webp')} 900w, ${image} 1920w`, sizes: '100vw' } : {})} />
      </div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgba(6,40,26,.94)_0%,rgba(6,40,26,.78)_42%,rgba(6,40,26,.35)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-leaf-950/80 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute -bottom-[0.18em] left-0 -z-10 select-none whitespace-nowrap font-display text-[22vw] font-extrabold leading-none tracking-[-0.06em] text-white/[0.06] md:text-[15vw]">
        {ghost}
      </div>
      <Leaf className="pg-float pointer-events-none absolute right-[6%] top-[22%] -z-10 hidden h-16 w-16 text-leaf-500/50 blur-[1px] md:block" style={{ '--r': '-18deg' } as CSSProperties} />
      <Leaf className="pg-float pointer-events-none absolute right-[30%] bottom-[16%] -z-10 hidden h-8 w-8 text-harvest-500/60 md:block" style={{ '--r': '40deg', animationDelay: '-3s' } as CSSProperties} />
      <div className="mx-auto grid max-w-[1320px] items-end gap-10 px-4 pb-14 pt-28 sm:px-6 md:pb-20 md:pt-40 lg:grid-cols-[1.25fr_1fr] lg:px-10">
        <div className="min-w-0">
          <Crumbs items={crumbs} light />
          <div className="mt-6"><Eyebrow light>{eyebrow}</Eyebrow></div>
          <h1 className="mt-5 font-display text-[44px] font-extrabold leading-[0.98] tracking-[-0.035em] sm:text-[56px] lg:text-[80px]">
            {title} <span className="text-harvest-500">{accent}</span>
          </h1>
          {sub && <div className="mt-5 max-w-[560px] text-[17px] leading-relaxed text-white/85 md:text-[19px]">{sub}</div>}
          {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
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
