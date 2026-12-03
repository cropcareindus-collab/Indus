import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { products, groupOf, waLink } from '../lib/data'
import { useLive } from '../lib/live'
import { useSeo, breadcrumbLd } from '../lib/seo'
import { PageHero, Pill, Reveal, WaIcon, pad2 } from '../components/pages/kit'
import { StageScene, StagePack, useCutoutsState } from '../components/catalog/StudioPack'
import ProductCard from '../components/catalog/ProductCard'
import { GROUP_META, allGroups, groupMeta, groupCounts, groupFromSlug, slugify } from '../components/catalog/catalog'

type Sort = 'catalogue' | 'az' | 'za' | 'code'
const SORTS: { v: Sort; label: string }[] = [
  { v: 'catalogue', label: 'Catalogue order' }, { v: 'az', label: 'Name A–Z' }, { v: 'za', label: 'Name Z–A' }, { v: 'code', label: 'Product code' },
]

export default function Products() {
  const [params, setParams] = useSearchParams()
  const group = groupFromSlug(params.get('group'))
  const sort = (params.get('sort') as Sort) || 'catalogue'
  const [q, setQ] = useState(params.get('q') ?? '')
  const live = useLive()
  const counts = useMemo(groupCounts, [live])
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
  // QA BUG-12: a category chip filters in place; if the results heading is out of view, glide to it (never to the page top)
  const pickGroup = (v: string | null) => {
    setParam('group', v)
    requestAnimationFrame(() => {
      const h = document.getElementById('results'); if (!h) return
      const top = h.getBoundingClientRect().top
      if (top > 96 && top < window.innerHeight * 0.55) return
      const y = window.scrollY + top - 110
      const l = (window as unknown as { __lenis?: { scrollTo: (n: number) => void } }).__lenis
      if (l) l.scrollTo(y); else window.scrollTo({ top: y, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    })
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
  }, [q, group, sort, live])

  useSeo({
    title: group ? `${group} | Indus Crop Care Products` : 'Products: Crop Protection & Plant Nutrition',
    description: group
      ? `${counts[group]} Indus Crop Care ${group.toLowerCase()} with product code, formulation and specifications. Enquire on WhatsApp.`
      : `Browse all ${products.length} Indus Crop Care products: insecticides, herbicides, fungicides, bio stimulants, biofertilizers, water-soluble and organic fertilizers and micronutrients.`,
    path: '/products' + (group ? `?group=${slugify(group)}` : ''),
    jsonLd: breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }]),
  })

  const { map: cut } = useCutoutsState()
  const hero = useMemo(() => {
    const has = (x: typeof products[number]) => !!cut[x.slug]
    const pool = group ? products.filter(p => groupOf(p.category) === group && has(p)) : products.filter(p => p.isFeatured && has(p))
    const p = pool[0] ?? products.find(has)
    return p ? { p, cut: cut[p.slug] } : null
  }, [group, cut, live])

  return (
    <div className="bg-paper">
      <PageHero
        image="/media/v2/stage-desktop.webp"
        bg={<StageScene pack={hero ? <StagePack key={hero.p.slug} src={hero.cut} alt={`${hero.p.name} pack`} /> : undefined} />}
        ghost={group ? GROUP_META[group]?.word ?? 'PROTECT' : 'PROTECT'}
        eyebrow={`${products.length} products · ${allGroups().length} groups`}
        title={group ? 'Our' : 'Every crop need,'} accent={group ? group + '.' : 'one catalogue.'}
        crumbs={[{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }]}
        sub={<>Crop protection and plant nutrition from Indus Crop Care, made under ISO 9001:2015 quality standards.</>}
      >
        <Pill href="#catalogue" variant="gold">Browse catalogue</Pill>
        <Pill href={waLink('Hello Indus Crop Care, I want product details.')} external variant="ghost"><WaIcon /> Ask on WhatsApp</Pill>
      </PageHero>

      <section id="catalogue" className="container-site scroll-mt-24 py-12 md:py-16">
        <div className="pg-card p-3 md:p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search products</span>
              <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/70" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="9" cy="9" r="6" /><path d="m14 14 4 4" strokeLinecap="round" /></svg>
              <input value={q} onChange={e => setQ(e.target.value)} type="search" placeholder="Name, code or formulation"
                className="h-12 w-full rounded-full bg-paper pl-12 pr-4 text-[15px] text-ink ring-1 ring-ink/10 placeholder:text-ink/70 focus:outline-none focus:ring-2 focus:ring-leaf-500" />
            </label>
            <label className="flex items-center gap-2 text-[14px] font-medium text-ink/70">
              <span className="shrink-0">Sort</span>
              <select value={sort} onChange={e => setParam('sort', e.target.value === 'catalogue' ? null : e.target.value)}
                className="h-12 w-full rounded-full bg-paper px-4 text-[15px] font-semibold text-ink ring-1 ring-ink/10 focus:outline-none focus:ring-2 focus:ring-leaf-500 md:w-auto">
                {SORTS.map(s => <option key={s.v} value={s.v}>{s.label}</option>)}
              </select>
            </label>
          </div>
          <div className="pg-noscroll pg-fade-x -mx-3 mt-3 flex gap-2 overflow-x-auto px-3 pb-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filter by product group">
            <Chip active={!group} onClick={() => pickGroup(null)} label="All" count={products.length} />
            {allGroups().map(g => (
              <Chip key={g} active={group === g} onClick={() => pickGroup(group === g ? null : slugify(g))} label={g} count={counts[g] ?? 0} tint={groupMeta(g).tint} />
            ))}
          </div>
        </div>

        <div className="mt-8 flex items-end justify-between gap-4">
          <h2 id="results" className="scroll-mt-28 font-display text-[26px] font-extrabold tracking-[-0.02em] text-ink md:text-[34px]">{group ?? 'All products'}</h2>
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
      className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-all duration-300 ${active ? 'text-white shadow-[0_8px_18px_-8px_rgba(12,26,18,.5)]' : 'bg-paper text-ink/75 ring-1 ring-ink/10 hover:ring-ink/25'}`}
      style={active ? { background: tint } : undefined}>
      {label}
      <span className={`rounded-full px-2 py-0.5 text-[11.5px] ${active ? 'bg-white/20 text-white' : 'bg-white text-ink/70 ring-1 ring-ink/5'}`}>{count}</span>
    </button>
  )
}
