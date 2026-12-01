import { useMemo, useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { products, groupOf, waLink, loadProductFull, type Product } from '../lib/data'
import { useSeo, breadcrumbLd, absUrl, SITE_URL } from '../lib/seo'
import { Crumbs, Pill, Reveal, WaIcon, SafeImg, Arrow, Eyebrow, pad2 } from '../components/pages/kit'
import ProductCard from '../components/catalog/ProductCard'
import { GROUP_META, slugify, productImg, productPic, cardPic } from '../components/catalog/catalog'
import NotFound from './NotFound'

export default function ProductDetail() {
  const { slug } = useParams()
  const p = products.find(x => x.slug === slug)
  if (!p) return <NotFound what="product" />
  return <Detail key={p.id} slug={p.slug} />
}

function Detail({ slug }: { slug: string }) {
  const base = products.find(x => x.slug === slug)!
  const [full, setFull] = useState<Product | null>(null)
  useEffect(() => { let on = true; loadProductFull(slug).then(f => { if (on && f) setFull(f) }).catch(() => {}); return () => { on = false } }, [slug])
  const p: Product = full ?? base
  const g = groupOf(p.category)
  const meta = GROUP_META[g]
  const shots = [productImg(p), p.sheetImageUrl].filter((s, i, a): s is string => !!s && a.indexOf(s) === i)
  const [shot, setShot] = useState(0)
  const [zoomOpen, setZoomOpen] = useState(false)
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null)
  const related = useMemo(() => products.filter(x => x.id !== p.id && groupOf(x.category) === g).slice(0, 8), [p.id, g])
  const idx = products.findIndex(x => x.id === p.id)
  const enquiry = `Enquiry: ${p.name} (${p.code})`
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }, { name: g, path: `/products?group=${slugify(g)}` }, { name: p.name, path: `/products/${p.slug}` }]

  useSeo({
    title: `${p.name} (${p.formulation ?? p.category}) | ${p.code}`,
    description: (p.shortDescription || `${p.name} by Indus Crop Care: ${p.formulation ?? ''} ${g}.`).slice(0, 158),
    path: `/products/${p.slug}`,
    image: productImg(p),
    jsonLd: [
      {
        '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.code, mpn: p.code,
        image: shots.map(absUrl), description: p.description || p.shortDescription, category: `${g} > ${p.category}`,
        brand: { '@type': 'Brand', name: 'Indus Crop Care' },
        manufacturer: { '@type': 'Organization', name: 'Indus Crop Care Pvt. Ltd.', url: SITE_URL },
        url: `${SITE_URL}/products/${p.slug}`,
        ...(p.formulation ? { additionalProperty: [{ '@type': 'PropertyValue', name: 'Technical composition', value: p.formulation }] } : {}),
      },
      breadcrumbLd(crumbs),
    ],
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

  return (
    <div className="bg-paper">
      <section className="relative isolate overflow-hidden rounded-b-[36px] bg-[radial-gradient(120%_80%_at_80%_0%,#e3f4ea_0%,#fbfaf6_60%)] md:rounded-b-[56px]">
        <div aria-hidden className="pointer-events-none absolute -bottom-[0.16em] right-0 -z-10 select-none whitespace-nowrap font-display text-[24vw] font-extrabold leading-none tracking-[-0.06em] md:text-[17vw]" style={{ color: meta.tint, opacity: 0.07 }}>
          {meta.word}
        </div>
        <div className="mx-auto max-w-[1320px] px-4 pb-14 pt-28 sm:px-6 md:pb-20 md:pt-36 lg:px-10">
          <Crumbs items={crumbs} />
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
            <div className="min-w-0">
              <button type="button" onClick={() => setZoomOpen(true)} aria-label={`Zoom ${p.name} pack image`}
                onMouseMove={e => { const r = e.currentTarget.getBoundingClientRect(); setLens({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }) }}
                onMouseLeave={() => setLens(null)}
                className="group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-[28px] bg-[#b4b6b5] shadow-[0_2px_4px_rgba(12,26,18,.05),0_30px_60px_-24px_rgba(12,26,18,.35)] ring-1 ring-ink/5">
                <SafeImg {...(shot === 0 ? productPic(p, '(min-width: 1024px) 600px, 92vw') : cardPic(p))} alt={`${p.name} ${p.formulation ?? ''} pack shot`} loading="eager"
                  className="h-full w-full object-cover transition-transform duration-300 ease-out"
                  style={lens ? { transform: 'scale(1.9)', transformOrigin: `${lens.x}% ${lens.y}%` } : undefined} />
                <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[12px] font-semibold text-ink shadow backdrop-blur">
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="9" cy="9" r="6" /><path d="m14 14 4 4M9 6v6M6 9h6" strokeLinecap="round" /></svg>
                  Tap to zoom
                </span>
              </button>
              {shots.length > 1 && (
                <div className="mt-4 flex gap-3" role="group" aria-label="Product images">
                  {shots.map((s, i) => (
                    <button key={s} type="button" onClick={() => setShot(i)} aria-pressed={shot === i} aria-label={i === 0 ? 'Pack shot' : 'Product card'}
                      className={`h-20 w-16 overflow-hidden rounded-[14px] bg-[#b4b6b5] ring-2 transition ${shot === i ? 'ring-leaf-600' : 'ring-transparent opacity-70 hover:opacity-100'}`}>
                      <SafeImg {...(i === 0 ? productPic(p, '64px') : cardPic(p))} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="min-w-0 lg:pt-6">
              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/products?group=${slugify(g)}`} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-white" style={{ background: meta.tint }}>{g}</Link>
                <span className="rounded-full bg-white px-3 py-1.5 text-[12.5px] font-bold tracking-wide text-ink/75 ring-1 ring-ink/10">{p.code}</span>
                {p.category !== g && <span className="rounded-full bg-white px-3 py-1.5 text-[12.5px] font-medium text-ink/60 ring-1 ring-ink/10">{p.category}</span>}
              </div>
              <h1 className="mt-5 break-words font-display text-[48px] font-extrabold leading-[0.95] tracking-[-0.04em] text-ink sm:text-[64px] lg:text-[84px]">
                {p.name}<span style={{ color: meta.tint }}>.</span>
              </h1>
              {p.formulation && (
                <p className="mt-4 font-display text-[20px] font-bold tracking-[-0.01em] text-leaf-700 md:text-[24px]">{p.formulation}</p>
              )}
              {p.shortDescription && <p className="mt-4 max-w-[560px] text-[16.5px] leading-relaxed text-ink/70">{p.shortDescription}</p>}
              <div className="mt-7 flex flex-wrap gap-3">
                <Pill href={waLink(enquiry)} external><WaIcon /> Enquire on WhatsApp</Pill>
                <Pill href="tel:+918886069143" variant="outline">Call +91 88860 69143</Pill>
              </div>
              <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[['Product code', p.code], ['Group', g], ['Made by', 'Indus Crop Care']].map(([k, v]) => (
                  <div key={k} className="pg-card px-4 py-3.5">
                    <dt className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-ink/50">{k}</dt>
                    <dd className="mt-1 text-[15px] font-bold leading-snug text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1320px] gap-6 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-2 lg:gap-8 lg:px-10">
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
          <table className="w-full text-left text-[15px]">
            <caption className="sr-only">{p.name} specifications</caption>
            <tbody>
              {specs.map((s, i) => (
                <tr key={s.label + i} className={i % 2 ? '' : 'bg-leaf-50/70'}>
                  <th scope="row" className="w-[42%] px-6 py-3.5 align-top font-semibold text-ink/60 md:px-9">{s.label}</th>
                  <td className="px-6 py-3.5 align-top font-semibold text-ink md:pr-9">{s.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="m-4 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-leaf-900 p-5 text-white md:m-6">
            <p className="text-[15px] font-semibold">Need dosage or dealer details?</p>
            <Pill href={waLink(enquiry)} external variant="gold"><WaIcon /> Ask our team</Pill>
          </div>
        </Reveal>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1320px] px-4 pb-16 sm:px-6 md:pb-24 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>More {g.toLowerCase()}</Eyebrow>
              <h2 className="mt-4 font-display text-[32px] font-extrabold tracking-[-0.03em] text-ink md:text-[46px]">From the same <span className="text-leaf-700">family</span></h2>
            </div>
            <Pill to={`/products?group=${slugify(g)}`} variant="outline">View all {g.toLowerCase()} <Arrow /></Pill>
          </div>
          <div className="pg-noscroll -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
            {related.slice(0, 4).map(r => (
              <div key={r.id} className="w-[62%] shrink-0 snap-start sm:w-[40%] lg:w-auto"><ProductCard p={r} /></div>
            ))}
          </div>
          <div className="mt-10 flex items-center justify-between gap-3 border-t border-ink/10 pt-6 text-[14px] font-semibold">
            {idx > 0 ? <Link className="rounded-full text-ink/70 hover:text-leaf-700" to={`/products/${products[idx - 1].slug}`}>← {products[idx - 1].name}</Link> : <span />}
            <span className="text-ink/45">{pad2(idx + 1)} / {products.length}</span>
            {idx < products.length - 1 ? <Link className="rounded-full text-right text-ink/70 hover:text-leaf-700" to={`/products/${products[idx + 1].slug}`}>{products[idx + 1].name} →</Link> : <span />}
          </div>
        </section>
      )}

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
