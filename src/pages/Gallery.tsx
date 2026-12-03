import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { gallery, waLink, type GalleryItem } from '../lib/data'
import { useLive } from '../lib/live'
import { useSeo, breadcrumbLd } from '../lib/seo'
import { PageHero, Pill, Reveal, WaIcon, pad2 } from '../components/pages/kit'
import { slugify } from '../components/catalog/catalog'
import dims from '../components/pages/galleryDims.json'

/** Phone photos carry a "GPS Map Camera" stamp at the bottom: show them cropped above it (events are clean). */
const CROP = 0.25
const isVideo = (g: GalleryItem) => g.mediaType === 'video' && !!g.videoUrl
const frame = (id: string, category: string, g?: GalleryItem) => {
  if (g && isVideo(g)) return { aspectRatio: g.width && g.height ? `${g.width} / ${g.height}` : '16 / 9', c: 0 }
  const d = (dims as Record<string, number[]>)[id]
  const c = category === 'Corporate Events' ? 0 : CROP
  return d ? { aspectRatio: `${d[0]} / ${Math.round(d[1] * (1 - c))}`, c } : { aspectRatio: '4 / 3', c }
}
const opt = (id: string, w: 800 | 1600) => `/media/opt/gallery/${id}-${w}.webp`

const CATS = ['Field Trials & Crop Health', 'Farmer Interactions', 'Farmer Seminars', 'Distribution Network', 'Corporate Events']
/** Same key the admin uses: case-, space- and hyphen-insensitive. */
const catKey = (s: unknown) => String(s ?? '').toLowerCase().replace(/[\s\-_]+/g, '')

export default function Gallery() {
  const [params, setParams] = useSearchParams()
  const live = useLive()
  // built-in tabs always; admin-made categories only once a published item uses them
  const cats = useMemo(() => {
    const seen = new Set(CATS.map(catKey)); const extra: string[] = []
    for (const g of gallery) { const k = catKey(g.category); if (k && !seen.has(k)) { seen.add(k); extra.push(String(g.category).trim()) } }
    return [...CATS, ...extra.sort((a, b) => a.localeCompare(b))]
  }, [live])
  const cat = cats.find(c => slugify(c) === params.get('cat')) ?? null
  const items = useMemo(() => gallery.filter(g => !cat || catKey(g.category) === catKey(cat)), [cat, live])
  const counts = useMemo(() => Object.fromEntries(cats.map(c => [c, gallery.filter(g => catKey(g.category) === catKey(c)).length])), [cats, live])
  const [open, setOpen] = useState<number | null>(null)

  useSeo({
    title: 'Gallery: Field Trials, Farmers & Events',
    description: `${gallery.length} real photos from Indus Crop Care field trials, farmer meetings, seminars, dealer network and corporate events across Telangana and Andhra Pradesh.`,
    path: '/gallery',
    image: '/images/gallery/indus-field-paddy-paidipalle.jpg',
    jsonLd: breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Gallery', path: '/gallery' }]),
  })

  return (
    <div className="bg-paper">
      <PageHero
        image="/media/v2/gallery-hero-1600.webp" imgPos="center 40%" ghost="FIELD"
        eyebrow={`${gallery.length} real photos · 5 stories`}
        title="From the field," accent="not a studio."
        crumbs={[{ name: 'Home', path: '/' }, { name: 'Gallery', path: '/gallery' }]}
        sub="Field trials, farmer meetings, seminars, our dealer network and team events."
      >
        <Pill href="#photos" variant="gold">View photos</Pill>
      </PageHero>

      <section id="photos" className="container-site scroll-mt-24 py-12 md:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="pg-noscroll pg-fade-x -mx-4 flex min-w-0 flex-1 basis-full gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:basis-auto md:flex-wrap md:px-0" role="group" aria-label="Filter photos">
            <Tab active={!cat} label="All" n={gallery.length} onClick={() => setParams({}, { replace: true, preventScrollReset: true })} />
            {cats.map(c => <Tab key={c} active={cat === c} label={c} n={counts[c]} onClick={() => setParams(cat === c ? {} : { cat: slugify(c) }, { replace: true, preventScrollReset: true })} />)}
          </div>
          <p className="ml-auto text-[14px] font-semibold text-ink/70" aria-live="polite"><span className="text-ink">{pad2(items.length)}</span> / {gallery.length}</p>
        </div>

        <div className="pg-masonry mt-8">
          {items.map((g, i) => (
            <Reveal key={g.id} delay={(i % 4) * 60} className="mb-2.5 break-inside-avoid sm:mb-4 md:mb-5">
              {isVideo(g) ? <VideoCard g={g} /> : <button type="button" onClick={() => setOpen(i)} className="pg-card pg-lift group block w-full overflow-hidden p-1.5 text-left sm:p-2" aria-label={`Open photo: ${g.title}`}>
                <div className="relative overflow-hidden rounded-[16px] sm:rounded-[18px]" style={{ aspectRatio: frame(g.id, g.category).aspectRatio }}>
                  <img src={opt(g.id, 800)} srcSet={`${opt(g.id, 800)} 800w, ${opt(g.id, 1600)} 1600w`} sizes="(min-width: 960px) 30vw, 50vw" alt={g.altText ?? g.title} loading={i < 6 ? 'eager' : 'lazy'} decoding="async"
                    onError={e => { const t = e.currentTarget; t.removeAttribute('srcset'); if (t.src !== g.imageUrl) t.src = g.imageUrl }}
                    className="pg-zoom absolute inset-x-0 top-0 block h-auto w-full" />
                </div>
                <div className="px-1.5 pb-1.5 pt-2.5 sm:px-2 sm:pb-2 sm:pt-3">
                  <p className="hidden text-[11.5px] font-bold uppercase tracking-[0.12em] text-leaf-700 sm:block">{g.category}</p>
                  <p className="font-display text-[13.5px] font-extrabold leading-snug text-ink sm:mt-1 sm:text-[16px]">{g.title}</p>
                </div>
              </button>}
            </Reveal>
          ))}
        </div>

        <div className="pg-card mt-12 flex flex-col items-start justify-between gap-4 p-6 md:flex-row md:items-center md:p-8">
          <div>
            <p className="font-display text-[24px] font-extrabold tracking-[-0.02em] text-ink md:text-[30px]">Want a field demo in <span className="text-leaf-700">your village?</span></p>
            <p className="mt-1 text-ink/60">Message our team with your crop and location.</p>
          </div>
          <Pill href={waLink('Hello Indus Crop Care, I would like a field demonstration. Crop: , Village: ')} external><WaIcon /> Ask on WhatsApp</Pill>
        </div>
      </section>

      {open !== null && items[open] && <Lightbox items={items} index={open} setIndex={setOpen} />}
    </div>
  )
}

/** Video items play in place (a <video> cannot sit inside the photo card's button). Nothing downloads until play. */
function VideoCard({ g }: { g: GalleryItem }) {
  return (
    <figure className="pg-card pg-lift block w-full overflow-hidden p-1.5 sm:p-2" data-testid="gallery-video">
      <div className="relative overflow-hidden rounded-[16px] bg-[#06140d] sm:rounded-[18px]" style={{ aspectRatio: frame(g.id, g.category, g).aspectRatio }}>
        <video src={g.videoUrl} poster={g.posterUrl || g.imageUrl || undefined} controls playsInline preload="none" controlsList="nodownload"
          aria-label={`Video: ${g.title}`} className="absolute inset-0 h-full w-full object-cover" />
      </div>
      <figcaption className="px-1.5 pb-1.5 pt-2.5 sm:px-2 sm:pb-2 sm:pt-3">
        <p className="hidden text-[11.5px] font-bold uppercase tracking-[0.12em] text-leaf-700 sm:block">{g.category} · Video</p>
        <p className="font-display text-[13.5px] font-extrabold leading-snug text-ink sm:mt-1 sm:text-[16px]">{g.title}</p>
      </figcaption>
    </figure>
  )
}

function Tab({ active, label, n, onClick }: { active: boolean; label: string; n: number; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-all duration-300 ${active ? 'bg-leaf-700 text-white shadow-[0_8px_18px_-8px_rgba(12,26,18,.5)]' : 'bg-white text-ink/75 ring-1 ring-ink/10 hover:ring-ink/25'}`}>
      {label}<span className={`rounded-full px-2 py-0.5 text-[11.5px] ${active ? 'bg-white/20' : 'bg-paper text-ink/70'}`}>{n}</span>
    </button>
  )
}

function Lightbox({ items, index, setIndex }: { items: typeof gallery; index: number; setIndex: (i: number | null) => void }) {
  const g = items[index]
  const close = useCallback(() => setIndex(null), [setIndex])
  const go = useCallback((d: number) => setIndex((index + d + items.length) % items.length), [index, items.length, setIndex])
  const closeRef = useRef<HTMLButtonElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const o = document.body.style.overflow; document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = o; prevFocus?.focus?.() }
  }, [])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [close, go])
  useEffect(() => { // preload neighbours
    [1, -1].forEach(d => { const n = items[(index + d + items.length) % items.length]; if (n && !isVideo(n)) { const im = new Image(); im.src = opt(n.id, 1600) } })
  }, [index, items])

  return (
    <div role="dialog" aria-modal="true" aria-label={`Photo ${index + 1} of ${items.length}: ${g.title}`}
      className="fixed inset-0 z-[100] flex flex-col bg-[#06140d]/95 backdrop-blur-md"
      onTouchStart={e => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }}
      onTouchEnd={e => {
        const t = touch.current; touch.current = null; if (!t) return
        const dx = e.changedTouches[0].clientX - t.x, dy = e.changedTouches[0].clientY - t.y
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1)
        else if (dy > 90) close()
      }}>
      <div className="flex items-center justify-between gap-3 px-4 pt-4 text-white sm:px-6">
        <p className="text-[14px] font-semibold text-white/75"><span className="text-white">{pad2(index + 1)}</span> / {pad2(items.length)}</p>
        <button ref={closeRef} type="button" onClick={close} aria-label="Close photo" className="grid h-12 w-12 place-items-center rounded-full bg-white/12 ring-1 ring-white/25 transition hover:bg-white/25">
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M5 5l10 10M15 5 5 15" strokeLinecap="round" /></svg>
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 py-3 sm:px-20" onClick={e => { if (e.target === e.currentTarget) close() }}>
        <div key={g.id} className="relative max-h-full max-w-full overflow-hidden rounded-[20px] shadow-2xl" style={{ aspectRatio: frame(g.id, g.category, g).aspectRatio, height: '100%', animation: 'pg-lb .35s cubic-bezier(.2,.7,.2,1)' }}>
          {isVideo(g) ? <video src={g.videoUrl} poster={g.posterUrl || g.imageUrl || undefined} controls playsInline preload="metadata" aria-label={`Video: ${g.title}`} className="absolute inset-0 h-full w-full bg-black object-contain" /> : <img src={opt(g.id, 1600)} alt={g.altText ?? g.title} onError={e => { const t = e.currentTarget; if (t.src !== g.imageUrl) t.src = g.imageUrl }}
            className="absolute inset-0 h-full w-full object-cover object-top" style={{ height: `${100 / (1 - frame(g.id, g.category).c)}%` }} />}
        </div>
        <style>{`@keyframes pg-lb{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){img{animation:none!important}}`}</style>
        {[-1, 1].map(d => (
          <button key={d} type="button" onClick={() => go(d)} aria-label={d < 0 ? 'Previous photo' : 'Next photo'}
            className={`absolute top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-lg transition hover:scale-105 sm:grid ${d < 0 ? 'left-4' : 'right-4'}`}>
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d={d < 0 ? 'M12 4 6 10l6 6' : 'm8 4 6 6-6 6'} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        ))}
      </div>
      <div className="mx-auto w-full max-w-[900px] px-4 pb-5 text-center text-white sm:px-6 sm:pb-7">
        <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-harvest-500">{g.category}</p>
        <p className="mt-1.5 font-display text-[19px] font-extrabold leading-snug md:text-[22px]">{g.title}</p>
        {(g.caption || g.description) && <p className="mx-auto mt-1.5 max-w-[680px] text-[14.5px] leading-relaxed text-white/75">{g.caption || g.description}</p>}
        <div className="mt-4 flex justify-center gap-3 sm:hidden">
          <button type="button" onClick={() => go(-1)} className="h-11 rounded-full bg-white/12 px-5 text-[14px] font-semibold ring-1 ring-white/25">Prev</button>
          <button type="button" onClick={() => go(1)} className="h-11 rounded-full bg-white px-5 text-[14px] font-semibold text-ink">Next</button>
        </div>
      </div>
    </div>
  )
}
