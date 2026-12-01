import { useMemo, useState, useEffect, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import { products, groupOf, waLink } from '../lib/data'
import { useSeo, breadcrumbLd } from '../lib/seo'
import { PageHero, Pill, Reveal, WaIcon, SafeImg, pad2 } from '../components/pages/kit'
import ProductCard from '../components/catalog/ProductCard'
import { GROUP_ORDER, GROUP_META, groupCounts, groupFromSlug, slugify, productPic } from '../components/catalog/catalog'

type Sort = 'catalogue' | 'az' | 'za' | 'code'
const SORTS: { v: Sort; label: string }[] = [
  { v: 'catalogue', label: 'Catalogue order' }, { v: 'az', label: 'Name A–Z' }, { v: 'za', label: 'Name Z–A' }, { v: 'code', label: 'Product code' },
]

export default function Products() {
  const [params, setParams] = useSearchParams()
  const group = groupFromSlug(params.get('group'))
  const sort = (params.get('sort') as Sort) || 'catalogue'
  const [q, setQ] = useState(params.get('q') ?? '')
  const counts = useMemo(groupCounts, [])
  const PAGE = 24
  const [limit, setLimit] = useState(PAGE)
  useEffect(() => { setLimit(PAGE) }, [group, sort, q])

  useEffect(() => {
    const t = setTimeout(() => {
      // Read the live URL: a chip clicked during the debounce must not be overwritten by stale params.
      const next = new URLSearchParams(window.location.search)
      if ((next.get('q') ?? '') === q.trim()) return
      if (q.trim()) next.set('q', q.trim()); else next.delete('q')
      setParams(next, { replace: true, preventScrollReset: true })
    }, 250)
    return () => clearTimeout(t)
  }, [q]) // eslint-disable-line react-hooks/exhaustive-deps

  const setParam = (k: string, v: string | null) => {
    const next = new URLSearchParams(window.location.search)
    if (v) next.set(k, v); else next.delete(k)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const r = products.filter(p => (!group || groupOf(p.category) === group) &&
      (!needle || [p.name, p.code, p.formulation, p.category].some(f => f?.toLowerCase().includes(needle))))
    if (sort === 'az') r.sort((a, b) => a.name.localeCompare(b.name))
    else if (sort === 'za') r.sort((a, b) => b.name.localeCompare(a.name))
    else if (sort === 'code') r.sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }))
    else r.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999))
    return r
  }, [q, group, sort])

  useSeo({
    title: group ? `${group} | Indus Crop Care Products` : 'Products: Crop Protection & Plant Nutrition',
    description: group
      ? `${counts[group]} Indus Crop Care ${group.toLowerCase()} with product code, formulation and specifications. Enquire on WhatsApp.`
      : `Browse all ${products.length} Indus Crop Care products: insecticides, herbicides, fungicides, bio stimulants, biofertilizers, water-soluble and organic fertilizers and micronutrients.`,
    path: '/products' + (group ? `?group=${slugify(group)}` : ''),
    jsonLd: breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }]),
  })

  const fan = useMemo(() => {
    const pool = group ? products.filter(p => groupOf(p.category) === group) : products.filter(p => p.isFeatured)
    return (pool.length >= 3 ? pool : products).slice(0, 3)
  }, [group])

  return (
    <div className="bg-paper">
      <PageHero
        image="/media/ai/leaf-droplet-1920.webp" imgPos="center 50%"
        ghost={group ? GROUP_META[group]?.word ?? 'PROTECT' : 'PROTECT'}
        eyebrow={`${products.length} products · 8 groups`}
        title={group ? 'Our' : 'Every crop need,'} accent={group ? group + '.' : 'one catalogue.'}
        crumbs={[{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }]}
        sub={<>Crop protection and plant nutrition from Indus Crop Care, made under ISO 9001:2015 quality standards.</>}
        aside={
          <div className="relative mx-auto hidden h-[340px] w-full max-w-[440px] lg:block" aria-hidden>
            {fan.map((p, i) => (
              <div key={p.id} className="absolute top-1/2 w-[46%]" style={{ left: `${i * 27}%`, zIndex: i === 1 ? 3 : 1, transform: `translateY(calc(-50% + ${i === 1 ? -24 : 10}px))` }}>
                <div className="pg-float overflow-hidden rounded-[22px] bg-[#b4b6b5] shadow-[0_30px_60px_-20px_rgba(0,0,0,.6)] ring-1 ring-white/20"
                  style={{ '--r': `${(i - 1) * 7}deg`, animationDelay: `${-i * 2}s` } as CSSProperties}>
                  <SafeImg {...productPic(p, '200px')} alt="" className="aspect-[3/4] w-full object-cover" loading="eager" />
                </div>
              </div>
            ))}
          </div>
        }
      >
        <Pill href="#catalogue" variant="gold">Browse catalogue</Pill>
        <Pill href={waLink('Hello Indus Crop Care, I want product details.')} external variant="ghost"><WaIcon /> Ask on WhatsApp</Pill>
        <div className="mt-2 flex w-full gap-3 lg:hidden" aria-hidden>
          {fan.map((p, i) => (
            <div key={p.id} className="pg-float w-[30%] max-w-[130px] overflow-hidden rounded-[18px] bg-[#b4b6b5] shadow-[0_18px_36px_-16px_rgba(0,0,0,.6)] ring-1 ring-white/20" style={{ '--r': `${(i - 1) * 4}deg`, animationDelay: `${-i * 2}s` } as CSSProperties}>
              <SafeImg {...productPic(p, '200px')} alt="" className="aspect-[3/4] w-full object-cover" loading="eager" />
            </div>
          ))}
        </div>
      </PageHero>

      <section id="catalogue" className="mx-auto max-w-[1320px] scroll-mt-24 px-4 py-12 sm:px-6 md:py-16 lg:px-10">
        <div className="pg-card p-3 md:p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search products</span>
              <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/40" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="9" cy="9" r="6" /><path d="m14 14 4 4" strokeLinecap="round" /></svg>
              <input value={q} onChange={e => setQ(e.target.value)} type="search" placeholder="Search by name, code or formulation"
                className="h-12 w-full rounded-full bg-paper pl-12 pr-4 text-[15px] text-ink ring-1 ring-ink/10 placeholder:text-ink/45 focus:outline-none focus:ring-2 focus:ring-leaf-500" />
            </label>
            <label className="flex items-center gap-2 text-[14px] font-medium text-ink/70">
              <span className="shrink-0">Sort</span>
              <select value={sort} onChange={e => setParam('sort', e.target.value === 'catalogue' ? null : e.target.value)}
                className="h-12 w-full rounded-full bg-paper px-4 text-[15px] font-semibold text-ink ring-1 ring-ink/10 focus:outline-none focus:ring-2 focus:ring-leaf-500 md:w-auto">
                {SORTS.map(s => <option key={s.v} value={s.v}>{s.label}</option>)}
              </select>
            </label>
          </div>
          <div className="pg-noscroll -mx-3 mt-3 flex gap-2 overflow-x-auto px-3 pb-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filter by product group">
            <Chip active={!group} onClick={() => setParam('group', null)} label="All" count={products.length} />
            {GROUP_ORDER.map(g => (
              <Chip key={g} active={group === g} onClick={() => setParam('group', group === g ? null : slugify(g))} label={g} count={counts[g] ?? 0} tint={GROUP_META[g].tint} />
            ))}
          </div>
        </div>

        <div className="mt-8 flex items-end justify-between gap-4">
          <h2 className="font-display text-[26px] font-extrabold tracking-[-0.02em] text-ink md:text-[34px]">{group ?? 'All products'}</h2>
          <p className="shrink-0 text-[14px] font-semibold text-ink/70" aria-live="polite">
            <span className="text-ink">{pad2(list.length)}</span> / {products.length}
          </p>
        </div>

        {list.length ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {list.slice(0, limit).map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 60} className="h-full"><ProductCard p={p} eager={i < 4} /></Reveal>
            ))}
          </div>
        ) : null}
        {list.length > 0 && (
          <div className="mx-auto mt-10 flex max-w-[360px] flex-col items-center gap-3 text-center">
            <p className="text-[14px] font-semibold text-ink/60">Showing {Math.min(limit, list.length)} of {list.length}</p>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10" aria-hidden>
              <div className="h-full rounded-full bg-leaf-600 transition-all duration-500" style={{ width: `${(Math.min(limit, list.length) / list.length) * 100}%` }} />
            </div>
            {limit < list.length && <Pill variant="outline" onClick={() => setLimit(l => l + PAGE)}>Show {Math.min(PAGE, list.length - limit)} more</Pill>}
          </div>
        )}
        {list.length === 0 && (
          <div className="pg-card mt-6 flex flex-col items-center px-6 py-16 text-center">
            <img src="/images/branding/indus/indus-emblem-transparent.png" alt="" className="h-20 w-20 object-contain opacity-80" />
            <h3 className="mt-5 font-display text-[24px] font-extrabold text-ink">No product matches “{q}”</h3>
            <p className="mt-2 max-w-[420px] text-ink/60">Try a product name, a code like ICC-001, or an active ingredient. Our team can also help on WhatsApp.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Pill onClick={() => { setQ(''); setParam('group', null) }}>Clear filters</Pill>
              <Pill href={waLink(`Hello Indus Crop Care, I am looking for: ${q}`)} external variant="outline"><WaIcon /> Ask our team</Pill>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

function Chip({ active, onClick, label, count, tint = '#1f6d42' }: { active: boolean; onClick: () => void; label: string; count: number; tint?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-all duration-300 ${active ? 'text-white shadow-[0_8px_18px_-8px_rgba(12,26,18,.5)]' : 'bg-paper text-ink/75 ring-1 ring-ink/10 hover:ring-ink/25'}`}
      style={active ? { background: tint } : undefined}>
      {label}
      <span className={`rounded-full px-2 py-0.5 text-[11.5px] ${active ? 'bg-white/20 text-white' : 'bg-white text-ink/70 ring-1 ring-ink/5'}`}>{count}</span>
    </button>
  )
}
