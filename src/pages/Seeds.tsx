import { useMemo, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import { seeds, waLink } from '../lib/data'
import { useLive } from '../lib/live'
import { useSeo, breadcrumbLd, SITE_URL } from '../lib/seo'
import { PageHero, Pill, Reveal, WaIcon, SectionTitle, pad2 } from '../components/pages/kit'
import SeedCard from '../components/catalog/SeedCard'
import { slugify, vegOf } from '../components/catalog/catalog'

export default function Seeds() {
  const [params, setParams] = useSearchParams()
  const live = useLive()
  const crops = useMemo(() => {
    const m = new Map<string, { te: string; n: number }>()
    for (const s of seeds) { const c = m.get(s.category); m.set(s.category, { te: c?.te ?? (s.categoryTelugu ?? ''), n: (c?.n ?? 0) + 1 }) }
    return [...m.entries()]
  }, [live])
  const crop = crops.find(([c]) => slugify(c) === params.get('crop'))?.[0] ?? null
  const list = seeds.filter(s => !crop || s.category === crop)

  useSeo({
    title: 'INDAS F1 Hybrid Vegetable Seeds',
    description: `${seeds.length} INDAS F1 hybrid seed varieties from Indus Crop Care: bitter gourd, cucumber, okra, chilli, tomato and marigold, with Telugu details and harvest days.`,
    path: '/seeds',
    jsonLd: [
      breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Seeds', path: '/seeds' }]),
      { '@context': 'https://schema.org', '@type': 'ItemList', name: 'INDAS F1 hybrid seeds',
        itemListElement: seeds.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/seeds/${s.slug}`, name: `${s.name} ${s.code}` })) },
    ],
  })

  const fan = ['Bitter Gourd', 'Chilli', 'Tomato', 'Okra', 'Cucumber', 'Marigold'].map(c => ({ c, te: crops.find(([k]) => k === c)?.[1].te.split('/')[0].trim() ?? '', img: vegOf(c) ?? '' }))

  return (
    <div className="bg-paper">
      <PageHero
        image="/media/v2/crops/okra-1600.webp" imgPos="center 45%" ghost="SEEDS"
        eyebrow={`INDAS agri seeds · ${seeds.length} F1 hybrids`}
        title="Seeds that start a" accent="good harvest."
        crumbs={[{ name: 'Home', path: '/' }, { name: 'Seeds', path: '/seeds' }]}
        sub={<><span lang="te" className="pg-telugu block text-[20px] font-semibold text-harvest-100">రైతన్నకు భరోసా.. ఇండస్ ఉత్పాదనలు</span><span className="mt-1 block text-[15px] text-white/80">F1 hybrid bitter gourd, cucumber, okra, chilli, tomato and marigold.</span></>}
        aside={
          <div className="relative mx-auto hidden h-[360px] w-full max-w-[460px] lg:block" aria-hidden>
            {fan.map((f, i) => (
              <div key={f.c} className="absolute w-[31%]" style={{ left: `${(i % 3) * 34.5}%`, top: i < 3 ? '0%' : '50%', transform: `translateY(${i % 2 ? 18 : 0}px)` }}>
                <div className="pg-float relative overflow-hidden rounded-[22px] border-[3px] border-white/80 shadow-[0_24px_44px_-18px_rgba(0,0,0,.65)]" style={{ '--r': `${(i % 3 - 1) * 4}deg`, animationDelay: `${-i * 1.3}s` } as CSSProperties}>
                  <img src={f.img} alt="" loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
                  <span className="pg-telugu absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 pb-1.5 pt-6 text-center text-[15px] font-bold text-white">{f.te}</span>
                </div>
              </div>
            ))}
          </div>
        }
      >
        <Pill href="#varieties" variant="gold">See all varieties</Pill>
        <Pill href={waLink('Hello Indus Crop Care, I want INDAS hybrid seed details.')} external variant="ghost"><WaIcon /> Seed enquiry</Pill>
      </PageHero>

      <section id="varieties" className="container-site scroll-mt-24 py-14 md:py-20">
        <SectionTitle eyebrow="Choose your crop" title="Six crops," accent="17 hybrids." sub="Every variety with its Telugu name, harvest days and field details." />
        <div className="pg-noscroll pg-fade-x -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filter by crop">
          <CropChip active={!crop} onClick={() => setParams({}, { replace: true, preventScrollReset: true })} en="All crops" n={seeds.length} />
          {crops.map(([c, v]) => (
            <CropChip key={c} active={crop === c} te={v.te} en={c} n={v.n}
              onClick={() => setParams(crop === c ? {} : { crop: slugify(c) }, { replace: true, preventScrollReset: true })} />
          ))}
        </div>
        <p className="mt-6 text-right text-[14px] font-semibold text-ink/70" aria-live="polite"><span className="text-ink">{pad2(list.length)}</span> / {seeds.length}</p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3">
          {list.map((s, i) => <Reveal key={s.id} delay={(i % 3) * 60} className="h-full"><SeedCard s={s} /></Reveal>)}
          {list.length % 3 !== 0 && list.length % 2 !== 0 && (
            <Reveal delay={120} className={`h-full ${list.length % 3 === 1 ? 'md:col-span-2' : ''}`}>
              <a href={waLink('Hello Indus Crop Care, which INDAS seed suits my field? Crop: , Season: , Village: ')} target="_blank" rel="noopener noreferrer"
                className="pg-card pg-lift group relative flex h-full min-h-[240px] flex-col justify-end overflow-hidden bg-leaf-900 p-5 text-white sm:p-6">
                <img src="/media/v2/crops/tomato-800.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-45" />
                <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,40,26,.2),rgba(6,40,26,.92))]" />
                <span className="relative">
                  <span lang="te" className="pg-telugu block text-[22px] font-bold text-harvest-500 sm:text-[26px]">ఏ విత్తనం?</span>
                  <span className="mt-1 block text-balance font-display text-[22px] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-[28px]">Not sure which variety? Ask our team.</span>
                  <span className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-harvest-500 px-4 text-[14px] font-semibold text-ink"><WaIcon /> WhatsApp</span>
                </span>
              </a>
            </Reveal>
          )}
        </div>
      </section>

      <section className="container-site pb-20">
        <Reveal className="relative overflow-hidden rounded-[32px] bg-leaf-900 text-white">
          <img src="/media/v2/crops/chilli-1600.webp" srcSet="/media/v2/crops/chilli-800.webp 800w, /media/v2/crops/chilli-1600.webp 1600w" sizes="100vw" decoding="async" alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" loading="lazy" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,40,26,.95),rgba(6,40,26,.55))]" />
          <div className="relative grid gap-6 p-7 md:grid-cols-[1.4fr_1fr] md:items-center md:p-12">
            <div>
              <h2 className="font-display text-[32px] font-extrabold leading-[1.02] tracking-[-0.03em] md:text-[48px]">Find the right seed for <span className="text-harvest-500">your field.</span></h2>
              <p className="mt-3 max-w-[480px] text-white/80">Tell us your crop, season and village. Our team replies on WhatsApp with variety and dealer details.</p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Pill href={waLink('Hello Indus Crop Care, I need INDAS seed advice. Crop: , Season: , Village: ')} external variant="gold"><WaIcon /> Ask on WhatsApp</Pill>
              <Pill to="/contact" variant="ghost">Contact us</Pill>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  )
}

function CropChip({ active, onClick, en, te, n }: { active: boolean; onClick: () => void; en: string; te?: string; n: number }) {
  const veg = te ? vegOf(en) : undefined
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-all duration-300 ${active ? 'bg-leaf-700 text-white shadow-[0_8px_18px_-8px_rgba(12,26,18,.5)]' : 'bg-white text-ink/75 ring-1 ring-ink/10 hover:ring-ink/25'}`}>
      {veg && <img src={veg} alt="" className="-ml-2.5 h-8 w-8 rounded-full object-cover ring-2 ring-white" />}
      {te && <span className="pg-telugu">{te.split('/')[0].trim()}</span>}
      <span className={te ? (active ? 'text-white/75' : 'text-ink/70') : ''}>{en}</span>
      <span className={`rounded-full px-2 py-0.5 text-[11.5px] ${active ? 'bg-white/20' : 'bg-paper text-ink/70'}`}>{n}</span>
    </button>
  )
}
