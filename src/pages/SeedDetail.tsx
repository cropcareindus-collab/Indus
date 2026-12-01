import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { seeds, waLink, loadSeedFull, type Seed } from '../lib/data'
import { useSeo, breadcrumbLd, absUrl, SITE_URL } from '../lib/seo'
import { Crumbs, Pill, Reveal, WaIcon, SafeImg, Eyebrow, Arrow, pad2 } from '../components/pages/kit'
import SeedCard, { seedStr } from '../components/catalog/SeedCard'
import { slugify } from '../components/catalog/catalog'
import NotFound from './NotFound'

type SeedSpec = { label: string; value: string; labelTelugu?: string; valueTelugu?: string }

export default function SeedDetail() {
  const { slug } = useParams()
  const s = seeds.find(x => x.slug === slug)
  if (!s) return <NotFound what="seed" />
  return <Detail key={s.id} slug={s.slug} />
}

function Detail({ slug }: { slug: string }) {
  const base = seeds.find(x => x.slug === slug)!
  const [full, setFull] = useState<Seed | null>(null)
  useEffect(() => { let on = true; loadSeedFull(slug).then(f => { if (on && f) setFull(f) }).catch(() => {}); return () => { on = false } }, [slug])
  const s: Seed = full ?? base
  const sheet = seedStr(s, 'sheetImageUrl')
  const shots = [s.imageUrl, sheet].filter((x): x is string => !!x)
  const [shot, setShot] = useState(0)
  const [te, setTe] = useState(false)
  const specs = (Array.isArray(s.specifications) ? s.specifications : []) as SeedSpec[]
  const features = (Array.isArray(s.features) ? s.features : []) as string[]
  const same = seeds.filter(x => x.id !== s.id && x.category === s.category)
  const related = (same.length >= 2 ? same : [...same, ...seeds.filter(x => x.category !== s.category)]).slice(0, 4)
  const idx = seeds.findIndex(x => x.id === s.id)
  const enquiry = `Enquiry: ${s.name} (${s.code})`
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Seeds', path: '/seeds' }, { name: s.category, path: `/seeds?crop=${slugify(s.category)}` }, { name: s.code, path: `/seeds/${s.slug}` }]
  const facts = [
    ['Season', seedStr(s, 'cropSeason')], ['Harvest', seedStr(s, 'daysToHarvest')], ['Fruit length', seedStr(s, 'fruitLength')], ['Average weight', seedStr(s, 'averageWeight')],
  ].filter((f): f is [string, string] => !!f[1])

  useSeo({
    title: `INDAS ${s.code} ${s.name} Seeds`,
    description: (s.shortDescription || `${s.name} ${s.code} from INDAS agri seeds by Indus Crop Care.`).slice(0, 158),
    path: `/seeds/${s.slug}`,
    image: s.imageUrl,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'Product', name: `${s.name} ${s.code}`, sku: s.code, image: shots.map(absUrl),
        description: s.description || s.shortDescription, category: `Vegetable seeds > ${s.category}`,
        brand: { '@type': 'Brand', name: 'INDAS agri seeds' },
        manufacturer: { '@type': 'Organization', name: 'Indus Crop Care Pvt. Ltd.', url: SITE_URL }, url: `${SITE_URL}/seeds/${s.slug}` },
      breadcrumbLd(crumbs),
    ],
  })

  return (
    <div className="bg-paper">
      <section className="relative isolate overflow-hidden rounded-b-[36px] bg-[radial-gradient(120%_80%_at_85%_0%,#fff4cc_0%,#fbfaf6_55%)] md:rounded-b-[56px]">
        <div aria-hidden className="pointer-events-none absolute -bottom-[0.16em] right-0 -z-10 select-none whitespace-nowrap font-display text-[24vw] font-extrabold leading-none tracking-[-0.06em] text-soil-600/[0.08] md:text-[17vw]">F1</div>
        <div className="mx-auto max-w-[1320px] px-4 pb-14 pt-28 sm:px-6 md:pb-20 md:pt-36 lg:px-10">
          <Crumbs items={crumbs} />
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
            <div className="min-w-0">
              <div className={`overflow-hidden rounded-[28px] bg-white shadow-[0_2px_4px_rgba(12,26,18,.05),0_30px_60px_-24px_rgba(12,26,18,.35)] ring-1 ring-ink/5 ${shot === 0 ? 'aspect-[6/5]' : 'aspect-[3/4]'}`}>
                <SafeImg src={shots[shot]} fallback={sheet} alt={shot === 0 ? `${s.name} ${s.code} fruits` : `${s.name} ${s.code} INDAS seed sheet in Telugu`} loading="eager" className="h-full w-full object-cover object-top" />
              </div>
              {shots.length > 1 && (
                <div className="mt-4 flex gap-3" role="group" aria-label="Seed images">
                  {shots.map((src, i) => (
                    <button key={src} type="button" onClick={() => setShot(i)} aria-pressed={shot === i} aria-label={i === 0 ? 'Fruit photo' : 'Seed sheet'}
                      className={`h-20 w-20 overflow-hidden rounded-[14px] bg-white ring-2 transition ${shot === i ? 'ring-leaf-600' : 'ring-transparent opacity-70 hover:opacity-100'}`}>
                      <SafeImg src={src} fallback={sheet} alt="" className="h-full w-full object-cover object-top" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="min-w-0 lg:pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-leaf-700 px-3 py-1.5 text-[12.5px] font-semibold text-white">INDAS F1 hybrid</span>
                <Link to={`/seeds?crop=${slugify(s.category)}`} className="rounded-full bg-white px-3 py-1.5 text-[12.5px] font-semibold text-ink/75 ring-1 ring-ink/10 hover:ring-leaf-600">{s.category}</Link>
              </div>
              <p className="pg-telugu mt-5 text-[26px] font-bold text-soil-700 md:text-[32px]">{s.categoryTelugu}</p>
              <h1 className="mt-1 font-display text-[52px] font-extrabold leading-[0.95] tracking-[-0.04em] text-ink sm:text-[68px] lg:text-[88px]">
                {s.code}<span className="text-harvest-500">.</span>
              </h1>
              <p className="mt-3 font-display text-[20px] font-bold text-leaf-700 md:text-[24px]">{s.name}</p>
              {s.shortDescription && <p className="mt-4 max-w-[560px] text-[16.5px] leading-relaxed text-ink/70">{s.shortDescription}</p>}
              <dl className="mt-7 grid grid-cols-2 gap-3">
                {facts.map(([k, v]) => (
                  <div key={k} className="pg-card px-4 py-3.5">
                    <dt className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-ink/50">{k}</dt>
                    <dd className="mt-1 text-[15px] font-bold leading-snug text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-7 flex flex-wrap gap-3">
                <Pill href={waLink(enquiry)} external><WaIcon /> Enquire on WhatsApp</Pill>
                <Pill href="tel:+918886069143" variant="outline">Call +91 88860 69143</Pill>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1320px] gap-6 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-2 lg:gap-8 lg:px-10">
        <Reveal className="pg-card p-6 md:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Eyebrow>About this variety</Eyebrow>
            <div className="inline-flex rounded-full bg-paper p-1 ring-1 ring-ink/10" role="group" aria-label="Language">
              {[['English', false], ['తెలుగు', true]].map(([l, v]) => (
                <button key={String(l)} type="button" aria-pressed={te === v} onClick={() => setTe(v as boolean)}
                  className={`rounded-full px-4 py-1.5 text-[13px] font-semibold transition ${te === v ? 'bg-leaf-700 text-white' : 'text-ink/65'} ${v ? 'pg-telugu' : ''}`}>{l as string}</button>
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
          <p className="px-6 pb-6 pt-4 text-[13px] text-ink/50 md:px-9">Results depend on climate and farming practice.</p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1320px] px-4 pb-16 sm:px-6 md:pb-24 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-[32px] font-extrabold tracking-[-0.03em] text-ink md:text-[46px]">More <span className="text-leaf-700">INDAS</span> hybrids</h2>
          <Pill to="/seeds" variant="outline">All {seeds.length} seeds <Arrow /></Pill>
        </div>
        <div className="pg-noscroll -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
          {related.map(r => <div key={r.id} className="w-[62%] shrink-0 snap-start sm:w-[40%] lg:w-auto"><SeedCard s={r} /></div>)}
        </div>
        <div className="mt-10 flex items-center justify-between gap-3 border-t border-ink/10 pt-6 text-[14px] font-semibold">
          {idx > 0 ? <Link className="rounded-full text-ink/70 hover:text-leaf-700" to={`/seeds/${seeds[idx - 1].slug}`}>← {seeds[idx - 1].code}</Link> : <span />}
          <span className="text-ink/45">{pad2(idx + 1)} / {seeds.length}</span>
          {idx < seeds.length - 1 ? <Link className="rounded-full text-ink/70 hover:text-leaf-700" to={`/seeds/${seeds[idx + 1].slug}`}>{seeds[idx + 1].code} →</Link> : <span />}
        </div>
      </section>
    </div>
  )
}
