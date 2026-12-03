import { useMemo, useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { products, groupOf, loadProductFull, liveFull, type Product } from '../lib/data'
import { useSeo, breadcrumbLd } from '../lib/seo'
import { productTitle, productDescription, productAlt, productLd, ogFor, waEnquiry } from '../lib/seo-meta.mjs'
import ShareButton from '../components/ui/ShareButton'
import { Crumbs, Pill, Reveal, WaIcon, SafeImg, Arrow, Eyebrow, pad2 } from '../components/pages/kit'
import { useCutoutsState, StageScene, StagePack, StudioPack } from '../components/catalog/StudioPack'
import ProductCard from '../components/catalog/ProductCard'
import { slugify, productImg, productPic, cardPic } from '../components/catalog/catalog'
import NotFound from './NotFound'
import { useLive, liveDone } from '../lib/live'

export default function ProductDetail() {
  const { slug } = useParams()
  const live = useLive()
  const p = products.find(x => x.slug === slug)
  if (!p) return liveDone() ? <NotFound what="product" /> : <div className="min-h-screen" />
  return <Detail key={`${p.id}-${liveFull.has(p.slug) ? live : 0}`} slug={p.slug} />
}

function Detail({ slug }: { slug: string }) {
  const base = products.find(x => x.slug === slug)!
  const [full, setFull] = useState<Product | null>(null)
  useEffect(() => { let on = true; loadProductFull(slug).then(f => { if (on && f) setFull(f) }).catch(() => {}); return () => { on = false } }, [slug])
  const p: Product = full ?? base
  const g = groupOf(p.category)
  const shots = [productImg(p), p.sheetImageUrl].filter((s, i, a): s is string => !!s && a.indexOf(s) === i)
  const [shot, setShot] = useState(0)
  const [zoomOpen, setZoomOpen] = useState(false)
  const { map: cutMap, ready } = useCutoutsState()
  const cut = cutMap[p.slug]
  // QA BUG-07: browse the catalogue four at a time (catalogue order), starting right after this product
  const catalogue = useMemo(() => [...products].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)), [])
  const idx = catalogue.findIndex(x => x.id === p.id)
  const BATCH = 4
  const firstStart = Math.max(0, Math.min(idx + 1, catalogue.length - BATCH))
  const [start, setStart] = useState(firstStart)
  useEffect(() => { setStart(firstStart) }, [firstStart])
  const batch = catalogue.slice(start, start + BATCH)
  const canPrev = start > 0, canNext = start + BATCH < catalogue.length
  const enquiry = `Hello Indus Crop Care, I want details of ${p.name} (${p.code})${p.formulation ? `, ${p.formulation}` : ''}.`
  const waEnq = waEnquiry(enquiry, `/products/${p.slug}`)
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }, { name: g, path: `/products?group=${slugify(g)}` }, { name: p.name, path: `/products/${p.slug}` }]

  useSeo({
    title: productTitle(p),
    description: productDescription(p),
    path: `/products/${p.slug}`,
    image: ogFor(p.slug),
    imageAlt: productAlt(p),
    type: 'product',
    jsonLd: [productLd(p, [ogFor(p.slug), ...shots]), breadcrumbLd(crumbs)],
  })

  const closeBtn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!zoomOpen) return
    closeBtn.current?.focus()
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setZoomOpen(false) }
    window.addEventListener('keydown', k)
    const o = document.body.style.overflow; document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = o }
  }, [zoomOpen])

  const specs = (p.specifications ?? []).filter(s => s.value && !/catalogue reference/i.test(s.label))

  const SKIP = /^(product name|primary category|application sector|manufacturer|technical composition|brand)$/i
  const chips = specs.filter(sp => !SKIP.test(sp.label.trim()) && sp.value.length <= 42).slice(0, 5)
  const openZoom = (i: number) => { setShot(i); setZoomOpen(true) }

  // render the info block (with the page's only <h1>) once: in the hero on md+, under it on phones
  const [isMd, setIsMd] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches)
  useEffect(() => { const m = window.matchMedia('(min-width: 768px)'); const on = () => setIsMd(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on) }, [])
  const info = (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Link to={`/products?group=${slugify(g)}`} className="inline-flex min-h-11 items-center rounded-full bg-harvest-500 px-3.5 text-[12.5px] font-bold text-ink">{g}</Link>
        <span className="inline-flex min-h-11 items-center rounded-full bg-white/12 px-3.5 text-[12.5px] font-bold tracking-wide text-white ring-1 ring-white/25 backdrop-blur">{p.code}</span>
      </div>
      <h1 className="mt-4 break-words font-display text-[46px] font-extrabold leading-[0.95] tracking-[-0.045em] [text-shadow:0_2px_24px_rgba(0,0,0,.35)] sm:text-[60px] lg:text-[76px]">
        {p.name}<span className="text-harvest-500">.</span>
      </h1>
      {p.formulation && <p className="mt-3 text-balance font-display text-[24px] font-extrabold leading-[1.08] tracking-[-0.02em] text-harvest-100 md:text-[32px]">{p.formulation}</p>}
      {p.shortDescription && <p className="mt-3 line-clamp-3 max-w-[540px] text-[16px] leading-relaxed text-white/85">{p.shortDescription}</p>}
      {!!chips.length && (
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Key specifications">
          {chips.map(c => (
            <li key={c.label} className="inline-flex max-w-full items-center gap-2 rounded-full bg-white/12 py-2 pl-3 pr-3.5 text-[13px] ring-1 ring-white/25 backdrop-blur-md">
              <span className="shrink-0 font-semibold text-white/70">{c.label}</span><span className="truncate font-bold text-white">{c.value}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Pill href={waEnq} external variant="gold"><WaIcon /> Enquire on WhatsApp</Pill>
        <Pill href="tel:+918886069143" variant="ghost">Call +91 88860 69143</Pill>
        <ShareButton title={`${p.name} (${p.code}) | Indus Crop Care`} text={`${p.name} (${p.code})${p.formulation ? `, ${p.formulation}` : ''} by Indus Crop Care`} path={`/products/${p.slug}`} />
        {shots.length > 1 && (
          <button type="button" onClick={() => openZoom(1)} className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-white/12 py-1.5 pl-1.5 pr-4 text-[14px] font-semibold text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20">
            <span className="h-9 w-9 overflow-hidden rounded-full bg-white"><SafeImg {...cardPic(p)} alt="" className="h-full w-full object-cover" /></span>
            Product sheet
          </button>
        )}
      </div>
    </>
  )

  return (
    <div className="bg-paper pb-24 lg:pb-0">
      <section className="relative isolate overflow-hidden rounded-b-[36px] bg-leaf-950 text-white md:rounded-b-[56px]">
        <div className="pointer-events-none relative h-[74svh] min-h-[540px] md:h-[92svh] md:min-h-[680px] md:max-h-[960px]">
          <div className="pointer-events-auto absolute inset-0 -z-20">
            <StageScene mobilePack pack={ready && cut ? <StagePack key={p.slug} src={cut} alt={`${p.name} ${p.formulation ?? ''} Indus Crop Care pack`} drag /> : undefined} />
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,30,18,.62)_0%,rgba(8,30,18,.12)_22%,transparent_36%)]" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[22%] bg-[linear-gradient(180deg,transparent,rgba(6,40,26,.9))] md:hidden" />
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden bg-[radial-gradient(60%_90%_at_4%_70%,rgba(6,26,16,.86)_0%,rgba(6,26,16,.5)_48%,transparent_76%)] md:block" />
          <div className="container-site pointer-events-none relative flex h-full flex-col pt-24 md:pt-32 [&>*]:pointer-events-auto">
            <Crumbs items={crumbs} light />
            {isMd && <div className="mt-auto max-w-[600px] pb-14">{info}</div>}
            {ready && !cut && (
              <div className="pointer-events-none absolute bottom-[12%] left-1/2 w-[min(62vw,240px)] -translate-x-1/2 md:bottom-auto md:left-auto md:right-[9%] md:top-1/2 md:w-[300px] md:translate-x-0 md:-translate-y-1/2">
                <StudioPack p={p} eager className="shadow-[0_30px_60px_-24px_rgba(0,0,0,.65)] ring-1 ring-white/40" />
              </div>
            )}
            {<span aria-hidden className={`${cut ? '' : 'invisible '}mb-4 ml-auto mt-auto inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-[12px] font-semibold text-white/90 backdrop-blur md:mb-8 md:mt-0`}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4" /></svg> Drag the pack to turn it
            </span>}
          </div>
        </div>
        {!isMd && <div className="container-site pb-12 pt-2">{info}</div>}
      </section>

      <section className="container-site grid gap-6 py-14 md:py-20 lg:grid-cols-2 lg:gap-8">
        <Reveal className="pg-card p-6 md:p-9">
          <Eyebrow>About the product</Eyebrow>
          <h2 className="mt-4 font-display text-[30px] font-extrabold leading-tight tracking-[-0.03em] text-ink md:text-[38px]">What is <span className="text-leaf-700">{p.name}</span>?</h2>
          {!full && <div className="mt-5 space-y-2.5" aria-hidden>{[100, 92, 96, 70].map(w => <div key={w} className="h-3.5 animate-pulse rounded-full bg-ink/8" style={{ width: `${w}%` }} />)}</div>}
          {p.description && <p className="mt-4 text-[16px] leading-relaxed text-ink/70">{p.description}</p>}
          {!!p.features?.length && (
            <ul className="mt-6 space-y-3">
              {p.features.map(f => (
                <li key={f} className="flex gap-3 text-[15px] leading-snug text-ink/80">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-leaf-100 text-leaf-700" aria-hidden>
                    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3"><path d="m5 10 3.5 3.5L15 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          )}
        </Reveal>
        <Reveal delay={120} className="pg-card overflow-hidden">
          <div className="p-6 pb-2 md:p-9 md:pb-3">
            <Eyebrow>Specifications</Eyebrow>
            <h2 className="mt-4 font-display text-[30px] font-extrabold leading-tight tracking-[-0.03em] text-ink md:text-[38px]">Product <span className="text-leaf-700">facts</span></h2>
          </div>
          <table className="w-full table-fixed text-left text-[15px]">
            <caption className="sr-only">{p.name} specifications</caption>
            <tbody>
              {specs.map((s, i) => (
                <tr key={s.label + i} className={i % 2 ? '' : 'bg-leaf-50/70'}>
                  <th scope="row" className="w-[42%] break-words px-4 py-3.5 align-top font-semibold text-ink/60 sm:px-6 md:px-9">{s.label}</th>
                  <td className="break-words px-4 py-3.5 align-top font-semibold text-ink sm:px-6 md:pr-9">{s.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="m-4 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-leaf-900 p-5 text-white md:m-6">
            <p className="text-[15px] font-semibold">Need dosage or dealer details?</p>
            <Pill href={waEnq} external variant="gold"><WaIcon /> Ask our team</Pill>
          </div>
        </Reveal>
      </section>

      {batch.length > 0 && (
        <section className="container-site pb-16 md:pb-24" aria-labelledby="more-products">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>Catalogue</Eyebrow>
              <h2 id="more-products" className="mt-4 font-display text-[32px] font-extrabold tracking-[-0.03em] text-ink md:text-[46px]">More Indus <span className="text-leaf-700">products</span></h2>
            </div>
            <Pill to={`/products?group=${slugify(g)}`} variant="outline">View all {g.toLowerCase()} <Arrow /></Pill>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4" aria-live="polite">
            {batch.map(r => <div key={r.id} className="flex [&>*]:w-full"><ProductCard p={r} /></div>)}
          </div>
          <nav aria-label="Browse products four at a time" className="mt-10 flex items-center justify-between gap-3 border-t border-ink/10 pt-6">
            <BatchBtn dir="prev" disabled={!canPrev} onClick={() => setStart(s => Math.max(0, s - BATCH))} />
            <span className="text-center text-[14px] font-semibold tabular-nums text-ink/70">
              <span className="text-ink">{pad2(start + 1)}–{pad2(start + batch.length)}</span> / {catalogue.length}
            </span>
            <BatchBtn dir="next" disabled={!canNext} onClick={() => setStart(s => Math.min(catalogue.length - BATCH, s + BATCH))} />
          </nav>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-[45] border-t border-ink/[.06] bg-white px-3 pt-2.5 shadow-[0_-12px_30px_-18px_rgba(12,26,18,.45)] lg:hidden" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
        <div className="mx-auto flex max-w-[640px] items-center gap-3">
          <span className="grid h-12 w-10 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-leaf-50">
            {cut ? <img src={cut} alt="" className="h-11 w-auto object-contain" /> : <SafeImg {...productPic(p, '40px')} alt="" className="h-full w-full object-cover" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-display text-[15px] font-extrabold text-ink">{p.name}</span>
            <span className="block truncate text-[12px] text-ink/60">{p.code}{p.formulation ? ` · ${p.formulation}` : ''}</span>
          </span>
          <a href={waEnq} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#137a3c] px-4 text-[14.5px] font-semibold text-white"><WaIcon /> Enquire</a>
        </div>
      </div>

      {zoomOpen && (
        <div role="dialog" aria-modal="true" aria-label={`${p.name} zoomed image`} className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/92 p-4 backdrop-blur-sm" onClick={() => setZoomOpen(false)}>
          <button ref={closeBtn} type="button" onClick={() => setZoomOpen(false)} className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full bg-white text-ink shadow-lg" aria-label="Close zoom">
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M5 5l10 10M15 5 5 15" strokeLinecap="round" /></svg>
          </button>
          <div className="max-h-full overflow-auto rounded-[24px]" onClick={e => e.stopPropagation()}>
            <img src={shots[shot]} alt={`${p.name} pack, full size`} className="block max-h-[88svh] w-auto max-w-full rounded-[24px] object-contain" />
          </div>
        </div>
      )}
    </div>
  )
}


/** PREVIOUS / NEXT pill for the four-at-a-time catalogue browser (QA BUG-07). Disabled at either end. */
function BatchBtn({ dir, disabled, onClick }: { dir: 'prev' | 'next'; disabled: boolean; onClick: () => void }) {
  const next = dir === 'next'
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={next ? 'Next four products' : 'Previous four products'}
      className="inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-[14px] font-bold tracking-wide text-leaf-800 ring-1 ring-leaf-700/25 transition hover:bg-leaf-50 hover:ring-leaf-700/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf-600 disabled:pointer-events-none disabled:opacity-35">
      {!next && <span aria-hidden>←</span>}{next ? 'NEXT' : 'PREVIOUS'}{next && <span aria-hidden>→</span>}
    </button>
  )
}
