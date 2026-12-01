import { useEffect, useRef, useState } from 'react'
import { waLink } from '../../lib/data'
import { SectionHeading, Img, Reveal, Button, WhatsAppIcon, PhoneIcon, cn } from '../ui'
import { useVisible, prefersReduced } from './hooks'
import { opt, byCat } from './media'

/* 10. Leadership */
const LEADERS = [
  { name: 'K. Narendranath Dut', role: 'Managing Director', img: '/images/branding/indus/md-narendranath-dut.png', te: 'మేనేజింగ్ డైరెక్టర్' },
  { name: 'K. Anoopkumar', role: 'Director, Sales & Marketing', img: '/images/branding/indus/director-anoopkumar.png', te: 'డైరెక్టర్' },
]
export function Leadership() {
  return (
    <section aria-labelledby="lead-h" className="relative overflow-hidden bg-[radial-gradient(90%_70%_at_50%_0%,#fff4cc_0%,#f3ebe3_45%,#f2faf5_100%)] py-20 sm:py-28">
      <div className="container-site">
        <SectionHeading align="center" eyebrow="Leadership" telugu="నాయకత్వం" title={<span id="lead-h">The people behind</span>} accent="Indus." />
        <div className="mx-auto mt-12 grid max-w-3xl gap-5 sm:grid-cols-2">
          {LEADERS.map((l, k) => (
            <Reveal key={l.name} delay={k * 120}>
              <article className="group relative overflow-hidden rounded-[28px] border border-white/70 bg-white/70 p-3 shadow-[0_30px_70px_-34px_rgba(74,47,27,.55)] backdrop-blur">
                <div className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(160deg,#e3f4ea,#fff4cc)]" style={{ aspectRatio: '10/11' }}>
                  <img src={l.img} alt={`${l.name}, ${l.role}`} loading="lazy" width={400} height={440} className="absolute inset-0 size-full scale-[1.04] object-cover transition-transform duration-700 group-hover:scale-[1.08]" style={{ objectPosition: '50% 20%' }} />
                  <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/25 to-transparent" />
                </div>
                <div className="flex flex-col items-start gap-2 px-2 pb-2 pt-4 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-extrabold tracking-[-0.02em] text-balance">{l.name}</h3>
                    <p className="text-[15px] text-ink/65">{l.role}</p>
                  </div>
                  <span lang="te" className="shrink-0 rounded-full bg-leaf-50 px-3 py-1 font-telugu text-xs font-semibold text-leaf-800">{l.te}</span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* 11. Events strip: horizontal auto-scroll with pause */
export function Events() {
  const items = [...byCat('Corporate Events'), ...byCat('Farmer Seminars')].slice(0, 14)
  const [paused, setPaused] = useState(false)
  const row = [...items, ...items]
  return (
    <section aria-labelledby="ev-h" className="relative overflow-hidden py-20 sm:py-28">
      <div className="container-site flex flex-wrap items-end justify-between gap-6">
        <SectionHeading eyebrow="Events and seminars" telugu="సమావేశాలు" title={<span id="ev-h">Meetings that move</span>} accent="farms." />
        <div className="flex gap-2">
          <button type="button" onClick={() => setPaused(p => !p)} aria-pressed={paused} className="h-11 rounded-full border border-black/10 bg-white px-5 text-sm font-semibold">{paused ? 'Play' : 'Pause'} strip</button>
          <Button to="/gallery" variant="secondary">Gallery</Button>
        </div>
      </div>
      <div className="icc-marquee-wrap mt-10" data-paused={paused} onTouchStart={() => setPaused(true)}>
        <ul className="icc-marquee flex w-max gap-4 pl-4" style={{ ['--mq-dur' as string]: '70s' }}>
          {row.map((g, k) => (
            <li key={k} aria-hidden={k >= items.length || undefined} className={cn('w-[280px] shrink-0 sm:w-[360px]', k % 3 === 1 && 'mt-8')}>
              <figure className="overflow-hidden rounded-[24px] border border-black/[.06] bg-white p-1.5 shadow-[0_14px_30px_-20px_rgba(12,26,18,.4)]">
                <Img src={opt(g.imageUrl)} fallback={g.imageUrl} alt={k >= items.length ? '' : g.altText || g.title} ratio="4/3" className="rounded-[19px]" />
                <figcaption className="line-clamp-1 px-2.5 pb-1.5 pt-2.5 text-[14px] font-semibold text-ink/80">{g.title}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* 12. Final CTA: the droplet lands on a leaf */
export function FinalCTA() {
  const [ref, vis] = useVisible<HTMLDivElement>(0.35)
  const [landed, setLanded] = useState(false)
  useEffect(() => { if (vis) { const t = setTimeout(() => setLanded(true), prefersReduced() ? 0 : 50); return () => clearTimeout(t) } }, [vis])
  return (
    <section id="final-cta" aria-labelledby="cta-h" className="relative overflow-hidden px-3 pb-16 pt-6 sm:px-6">
      <div ref={ref} className="relative overflow-hidden rounded-[36px] bg-leaf-950 text-white">
        <picture>
          <source media="(max-width: 560px)" srcSet="/media/ai/field-sunrise-m.webp" />
          <img src="/media/ai/field-sunrise-1920.webp" alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        </picture>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,40,26,.35),rgba(6,40,26,.85))] lg:bg-[linear-gradient(90deg,rgba(6,40,26,.9),rgba(6,40,26,.55)_55%,rgba(6,40,26,.2))]" />
        <div className="relative mx-auto grid grid-cols-1 max-w-[1200px] items-center gap-8 px-6 py-16 sm:px-10 sm:py-24 lg:grid-cols-[1.2fr_.8fr]">
          <div>
            <SectionHeading tone="light" eyebrow="Crop advice" telugu="మా నిపుణులతో మాట్లాడండి" title={<span id="cta-h">Talk to our crop</span>} accent="experts." lead="Tell us your crop and problem. Our team replies on WhatsApp or by phone." />
            <div className="mt-8 flex flex-wrap gap-3 [&>a]:max-w-full [&>a]:whitespace-normal [&>a]:text-center">
              <Button href={waLink('Hello Indus Crop Care, I need advice for my crop. Crop: , Problem: , Village/District: ')} variant="whatsapp" size="lg" icon={<WhatsAppIcon />}>WhatsApp +91 88860 69143</Button>
              <Button href="tel:04024110478" variant="light" size="lg" icon={<PhoneIcon />}>Call 040-24110478</Button>
            </div>
          </div>
          <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[260px] sm:max-w-[320px]">
            <svg viewBox="0 0 320 320" className="absolute inset-0 size-full overflow-visible">
              <defs>
                <linearGradient id="cta-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3ed07f" /><stop offset="1" stopColor="#1f6d42" /></linearGradient>
                <radialGradient id="cta-drop" cx="35%" cy="35%" r="70%"><stop offset="0" stopColor="#fff" /><stop offset=".45" stopColor="#9fe0ff" /><stop offset="1" stopColor="#1478b8" /></radialGradient>
              </defs>
              <g style={{ transformOrigin: '60px 280px', transform: landed ? 'rotate(-4deg)' : 'rotate(0deg)', transition: 'transform .5s cubic-bezier(.3,1.6,.5,1) .9s' }}>
                <path d="M40 290 C 40 150 140 50 300 40 C 290 200 190 290 40 290z" fill="url(#cta-leaf)" />
                <path d="M40 290 C 120 210 200 130 300 40" stroke="#0b3d27" strokeOpacity=".45" strokeWidth="3" fill="none" />
                <path d="M120 210 L 110 150 M170 160 L 170 100 M220 110 L 230 70 M120 210 L 180 220 M170 160 L 230 170" stroke="#0b3d27" strokeOpacity=".25" strokeWidth="2" fill="none" />
              </g>
              <g style={{ transform: landed ? 'translateY(0)' : 'translateY(-240px)', opacity: landed ? 1 : 0, transition: 'transform .9s cubic-bezier(.55,0,1,.45), opacity .3s' }}>
                <path d="M178 118c0 0 -18 22 -18 36a18 18 0 0 0 36 0c0-14-18-36-18-36z" fill="url(#cta-drop)" stroke="#fff" strokeOpacity=".7" />
              </g>
              <circle cx="178" cy="166" r="10" fill="none" stroke="#fff" strokeWidth="2" style={{ opacity: landed ? 0 : 0, transformOrigin: '178px 166px', animation: landed ? 'icc-ripple 1s .9s ease-out both' : undefined }} />
            </svg>
            <style>{`@keyframes icc-ripple{0%{opacity:.9;transform:scale(.4)}100%{opacity:0;transform:scale(3.4)}}`}</style>
          </div>
        </div>
      </div>
    </section>
  )
}

/* Droplet thread: left rail on desktop, slim top progress line on mobile */
export function DropletRail() {
  const [p, setP] = useState(0)
  const [show, setShow] = useState(false)
  const raf = useRef(0)
  useEffect(() => {
    const on = () => {
      cancelAnimationFrame(raf.current)
      raf.current = requestAnimationFrame(() => {
        const end = document.getElementById('final-cta')
        const endY = end ? end.getBoundingClientRect().top + scrollY - innerHeight * .4 : document.documentElement.scrollHeight - innerHeight
        const start = innerHeight * .8
        const k = Math.max(0, Math.min(1, (scrollY - start) / Math.max(1, endY - start)))
        setP(k); setShow(scrollY > start && k < 1)
      })
    }
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf.current) }
  }, [])
  return (
    <>
      <div aria-hidden className={cn('pointer-events-none fixed bottom-[14vh] left-5 top-[18vh] z-30 hidden w-6 transition-opacity duration-500 min-[1400px]:block', show ? 'opacity-100' : 'opacity-0')}>
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-leaf-700/15" />
        <div className="absolute left-1/2 top-0 w-[2px] -translate-x-1/2 rounded-full bg-gradient-to-b from-leaf-500/0 to-leaf-500" style={{ height: `${p * 100}%` }} />
        <svg viewBox="0 0 20 26" className="absolute left-1/2 h-[26px] w-5 -translate-x-1/2 -translate-y-full drop-shadow-[0_4px_6px_rgba(20,120,184,.35)]" style={{ top: `${p * 100}%` }}>
          <defs><radialGradient id="rail-drop" cx="35%" cy="35%" r="70%"><stop offset="0" stopColor="#fff" /><stop offset=".45" stopColor="#7fd3f7" /><stop offset="1" stopColor="#1478b8" /></radialGradient></defs>
          <path d="M10 1s9 10 9 15.5A9 9 0 0 1 1 16.5C1 11 10 1 10 1z" fill="url(#rail-drop)" />
        </svg>
      </div>
      <div aria-hidden className={cn('pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] transition-opacity min-[1400px]:hidden', show ? 'opacity-100' : 'opacity-0')}>
        <div className="h-full rounded-r-full bg-gradient-to-r from-leaf-500 to-[#5cc8f0]" style={{ width: `${p * 100}%` }} />
      </div>
    </>
  )
}
