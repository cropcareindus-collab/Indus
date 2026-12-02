import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { AutoRail } from '../components/ui/AutoRail'
import { seeds, loadSeedFull, liveFull, type Seed } from '../lib/data'
import { useSeo, breadcrumbLd } from '../lib/seo'
import { seedTitle, seedDescription, seedAlt, seedLd, ogFor, waEnquiry } from '../lib/seo-meta.mjs'
import ShareButton from '../components/ui/ShareButton'
import { Crumbs, Pill, Reveal, WaIcon, SafeImg, Eyebrow, Arrow, pad2 } from '../components/pages/kit'
import SeedCard, { seedStr, teluguName } from '../components/catalog/SeedCard'
import { slugify, vegOf, cropScene } from '../components/catalog/catalog'
import NotFound from './NotFound'
import { useLive, liveDone } from '../lib/live'

type SeedSpec = { label: string; value: string; labelTelugu?: string; valueTelugu?: string }

export default function SeedDetail() {
  const { slug } = useParams()
  const live = useLive()
  const s = seeds.find(x => x.slug === slug)
  if (!s) return liveDone() ? <NotFound what="seed" /> : <div className="min-h-screen" />
  return <Detail key={`${s.id}-${liveFull.has(s.slug) ? live : 0}`} slug={s.slug} />
}

function Detail({ slug }: { slug: string }) {
  const base = seeds.find(x => x.slug === slug)!
  const [full, setFull] = useState<Seed | null>(null)
  useEffect(() => { let on = true; loadSeedFull(slug).then(f => { if (on && f) setFull(f) }).catch(() => {}); return () => { on = false } }, [slug])
  const s: Seed = full ?? base
  const sheet = seedStr(s, 'sheetImageUrl')
  const veg = vegOf(s.category)
  const [sheetOpen, setSheetOpen] = useState(false)
  const shots = [veg ?? s.imageUrl, sheet].filter((x): x is string => !!x)
  const [te, setTe] = useState(false)
  const specs = (Array.isArray(s.specifications) ? s.specifications : []) as SeedSpec[]
  const features = (Array.isArray(s.features) ? s.features : []) as string[]
  const same = seeds.filter(x => x.id !== s.id && x.category === s.category)
  const related = (same.length >= 2 ? same : [...same, ...seeds.filter(x => x.category !== s.category)]).slice(0, 4)
  const idx = seeds.findIndex(x => x.id === s.id)
  const enquiry = `Hello Indus Crop Care, I want details of INDAS ${s.code} ${s.name} seeds.`
  const waEnq = waEnquiry(enquiry, `/seeds/${s.slug}`)
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Seeds', path: '/seeds' }, { name: s.category, path: `/seeds?crop=${slugify(s.category)}` }, { name: s.code, path: `/seeds/${s.slug}` }]
  const facts = [
    ['Season', seedStr(s, 'cropSeason')], ['Harvest', seedStr(s, 'daysToHarvest')], ['Fruit length', seedStr(s, 'fruitLength')], ['Average weight', seedStr(s, 'averageWeight')],
  ].filter((f): f is [string, string] => !!f[1])

  useSeo({
    title: seedTitle(s),
    description: seedDescription(s),
    path: `/seeds/${s.slug}`,
    image: ogFor(s.slug),
    imageAlt: seedAlt(s),
    type: 'product',
    jsonLd: [seedLd(s, [ogFor(s.slug), ...shots, s.imageUrl].filter((v, i, a): v is string => !!v && a.indexOf(v) === i)), breadcrumbLd(crumbs)],
  })

  return (
    <div className="bg-paper">
      <section className="relative isolate overflow-hidden rounded-b-[36px] bg-leaf-950 text-white md:rounded-b-[56px]">
        <div aria-hidden className="absolute inset-0 -z-20"><picture><source media="(max-aspect-ratio: 1/1)" srcSet={cropScene(s.category).replace('-1600', '-m')} /><img src={cropScene(s.category)} srcSet={`${cropScene(s.category).replace('-1600', '-800')} 800w, ${cropScene(s.category)} 1600w`} sizes="100vw" alt="" fetchPriority="high" className="pg-kenburns h-full w-full object-cover" /></picture></div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,30,18,.7)_0%,rgba(8,30,18,.45)_40%,rgba(8,30,18,.9)_100%)] lg:bg-[linear-gradient(100deg,rgba(8,30,18,.35)_0%,rgba(8,30,18,.55)_45%,rgba(8,30,18,.88)_100%)]" />
        <div aria-hidden className="pg-ghost absolute -bottom-[.08em] right-[2%] -z-10 text-right text-[34vw] md:text-[22vw]">F1</div>
        <div className="container-site pb-14 pt-24 md:pb-20 md:pt-32">
          <Crumbs items={crumbs} light />
          <div className="mt-6 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
            <div className="min-w-0">
              <div className="relative mx-auto max-w-[520px]">
                <div className="overflow-hidden rounded-[32px] border-[5px] border-white/85 shadow-[0_40px_80px_-30px_rgba(0,0,0,.75)]">
                  <SafeImg src={veg ?? s.imageUrl} fallback={s.imageUrl} alt={`${s.category} grown from INDAS ${s.code} seeds`} loading="eager" className="aspect-square w-full object-cover" />
                </div>
                <span className="absolute -left-2 top-5 rounded-full bg-harvest-500 px-4 py-2 font-display text-[14px] font-extrabold text-ink shadow-lg sm:-left-4">INDAS F1 hybrid</span>
                {sheet && (
                  <button type="button" onClick={() => setSheetOpen(true)} className="absolute -bottom-6 right-3 flex items-center gap-3 rounded-[18px] bg-white p-2 pr-4 text-left text-ink shadow-[0_18px_40px_-16px_rgba(0,0,0,.55)] transition hover:-translate-y-0.5 sm:right-6">
                    <span className="h-16 w-12 overflow-hidden rounded-[10px] bg-paper"><SafeImg src={sheet} alt="" className="h-full w-full object-cover object-top" /></span>
                    <span><span className="block text-[13.5px] font-bold">Product sheet</span><span className="block text-[12px] text-ink/60">Telugu details · tap to open</span></span>
                  </button>
                )}
              </div>
            </div>
            <div className="min-w-0 pt-6 lg:pt-0">
              <p lang="te" className="pg-telugu text-[44px] font-bold leading-[1.1] text-harvest-500 sm:text-[56px] lg:text-[72px]">{teluguName(s)}</p>
              <h1 className="mt-2 font-display text-[50px] font-extrabold leading-[0.95] tracking-[-0.045em] sm:text-[64px] lg:text-[84px]">
                {s.code}<span className="text-harvest-500">.</span>
              </h1>
              <p className="mt-3 flex flex-wrap items-center gap-2 font-display text-[19px] font-bold text-white/90 md:text-[22px]">
                {s.name}
                <Link to={`/seeds?crop=${slugify(s.category)}`} className="relative inline-flex min-h-9 items-center rounded-full bg-white/12 px-3 py-1 text-[12.5px] after:absolute after:-inset-1 after:content-[''] font-semibold text-white ring-1 ring-white/30 backdrop-blur hover:bg-white/20">All {s.category.toLowerCase()}</Link>
              </p>
              {s.shortDescription && <p className="mt-4 max-w-[560px] text-[16.5px] leading-relaxed text-white/85">{s.shortDescription}</p>}
              {!!facts.length && (
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Key facts">
                  {facts.map(([k, v]) => (
                    <li key={k} className="inline-flex items-center gap-2 rounded-full bg-white/12 py-2 pl-3.5 pr-4 text-[13.5px] ring-1 ring-white/25 backdrop-blur-md">
                      <span className="font-semibold text-white/75">{k}</span><span className="font-bold text-white">{v}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-7 flex flex-wrap gap-3">
                <Pill href={waEnq} external variant="gold"><WaIcon /> Enquire on WhatsApp</Pill>
                <Pill href="tel:+918886069143" variant="ghost">Call +91 88860 69143</Pill>
                <ShareButton title={`INDAS ${s.code} ${s.name} | Indus Crop Care`} text={`INDAS ${s.code} ${s.name} seeds${s.categoryTelugu ? ` (${s.categoryTelugu})` : ''} by Indus Crop Care`} path={`/seeds/${s.slug}`} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-site grid gap-6 py-14 md:py-20 lg:grid-cols-2 lg:gap-8">
        <Reveal className="pg-card p-6 md:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Eyebrow>About this variety</Eyebrow>
            <div className="inline-flex rounded-full bg-paper p-1 ring-1 ring-ink/10" role="group" aria-label="Language">
              {[['English', false], ['తెలుగు', true]].map(([l, v]) => (
                <button key={String(l)} type="button" aria-pressed={te === v} onClick={() => setTe(v as boolean)}
                  className={`inline-flex min-h-10 items-center rounded-full px-4 py-1.5 text-[13px] font-semibold transition ${te === v ? 'bg-leaf-700 text-white' : 'text-ink/65'} ${v ? 'pg-telugu' : ''}`}>{l as string}</button>
              ))}
            </div>
          </div>
          {te
            ? <p className="pg-telugu mt-5 text-[17px] leading-[1.9] text-ink/80">{s.teluguDescription}</p>
            : <p className="mt-5 text-[16px] leading-relaxed text-ink/70">{s.description}</p>}
          {!full && <div className="mt-5 space-y-2.5" aria-hidden>{[100, 92, 96, 70].map(w => <div key={w} className="h-3.5 animate-pulse rounded-full bg-ink/8" style={{ width: `${w}%` }} />)}</div>}
          {!!features.length && !te && (
            <ul className="mt-6 space-y-3">
              {features.map(f => (
                <li key={f} className="flex gap-3 text-[15px] leading-snug text-ink/80">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-leaf-100 text-leaf-700" aria-hidden>
                    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3"><path d="m5 10 3.5 3.5L15 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>{f}
                </li>
              ))}
            </ul>
          )}
        </Reveal>
        <Reveal delay={120} className="pg-card overflow-hidden">
          <div className="p-6 pb-2 md:p-9 md:pb-3">
            <Eyebrow>Plant details</Eyebrow>
            <h2 className="mt-4 font-display text-[30px] font-extrabold tracking-[-0.03em] text-ink md:text-[38px]">Field <span className="text-leaf-700">facts</span></h2>
          </div>
          <table className="w-full text-left text-[15px]">
            <caption className="sr-only">{s.code} plant details</caption>
            <tbody>
              {specs.map((sp, i) => (
                <tr key={sp.label + i} className={i % 2 ? '' : 'bg-leaf-50/70'}>
                  <th scope="row" className="w-[40%] px-6 py-3.5 align-top font-semibold text-ink/60 md:px-9">
                    {te && sp.labelTelugu ? <span className="pg-telugu">{sp.labelTelugu}</span> : sp.label}
                  </th>
                  <td className="px-6 py-3.5 align-top font-semibold text-ink md:pr-9">
                    {te && sp.valueTelugu ? <span className="pg-telugu">{sp.valueTelugu}</span> : sp.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-6 pb-6 pt-4 text-[13px] text-ink/70 md:px-9">Results depend on climate and farming practice.</p>
        </Reveal>
      </section>

      <section className="container-site pb-16 md:pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-[32px] font-extrabold tracking-[-0.03em] text-ink md:text-[46px]">More <span className="text-leaf-700">INDAS</span> hybrids</h2>
          <Pill to="/seeds" variant="outline">All {seeds.length} seeds <Arrow /></Pill>
        </div>
        <AutoRail label="More INDAS hybrids" className="mt-8" pad="-mx-4 scroll-px-4 px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:px-0" trackClassName="pb-4 lg:grid lg:grid-cols-4 lg:overflow-visible" controlsClassName="mt-2 lg:hidden">
          {related.map(r => <div key={r.id} className="flex w-[62%] shrink-0 snap-start sm:w-[40%] lg:w-auto [&>*]:w-full"><SeedCard s={r} /></div>)}
        </AutoRail>
        <div className="mt-10 flex items-center justify-between gap-3 border-t border-ink/10 pt-6 text-[14px] font-semibold">
          {idx > 0 ? <Link className="inline-flex min-h-11 items-center rounded-full text-ink/70 hover:text-leaf-700" to={`/seeds/${seeds[idx - 1].slug}`}>← {seeds[idx - 1].code}</Link> : <span />}
          <span className="text-ink/70">{pad2(idx + 1)} / {seeds.length}</span>
          {idx < seeds.length - 1 ? <Link className="inline-flex min-h-11 items-center rounded-full text-ink/70 hover:text-leaf-700" to={`/seeds/${seeds[idx + 1].slug}`}>{seeds[idx + 1].code} →</Link> : <span />}
        </div>
      </section>
      {sheetOpen && sheet && (
        <div role="dialog" aria-modal="true" aria-label={`${s.code} product sheet`} className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/92 p-4 backdrop-blur-sm" onClick={() => setSheetOpen(false)}>
          <button type="button" autoFocus onClick={() => setSheetOpen(false)} className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full bg-white text-ink shadow-lg" aria-label="Close product sheet">
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M5 5l10 10M15 5 5 15" strokeLinecap="round" /></svg>
          </button>
          <img src={sheet} alt={`${s.name} ${s.code} INDAS product sheet in Telugu`} className="block max-h-[88svh] w-auto max-w-full rounded-[20px] object-contain" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  )
}
