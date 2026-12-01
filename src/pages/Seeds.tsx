import { useMemo, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import { seeds, waLink } from '../lib/data'
import { useSeo, breadcrumbLd, SITE_URL } from '../lib/seo'
import { PageHero, Pill, Reveal, WaIcon, SafeImg, SectionTitle, pad2 } from '../components/pages/kit'
import SeedCard, { seedStr } from '../components/catalog/SeedCard'
import { slugify } from '../components/catalog/catalog'

export default function Seeds() {
  const [params, setParams] = useSearchParams()
  const crops = useMemo(() => {
    const m = new Map<string, { te: string; n: number }>()
    for (const s of seeds) { const c = m.get(s.category); m.set(s.category, { te: c?.te ?? (s.categoryTelugu ?? ''), n: (c?.n ?? 0) + 1 }) }
    return [...m.entries()]
  }, [])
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

  const fan = [seeds[0], seeds[5], seeds[10]].filter(Boolean)

  return (
    <div className="bg-paper">
      <PageHero
        image="/media/ai/seedling-1920.webp" imgPos="center 55%" ghost="SEEDS"
        eyebrow={`INDAS agri seeds · ${seeds.length} F1 hybrids`}
        title="Seeds that start a" accent="good harvest."
        crumbs={[{ name: 'Home', path: '/' }, { name: 'Seeds', path: '/seeds' }]}
        sub={<><span className="pg-telugu block text-[20px] font-semibold text-harvest-100">రైతన్నకు భరోసా.. ఇండస్ ఉత్పాదనలు</span><span className="mt-1 block text-[14px] text-white/70">F1 hybrid bitter gourd, cucumber, okra, chilli, tomato and marigold.</span></>}
        aside={
          <div className="relative mx-auto hidden h-[360px] w-full max-w-[440px] lg:block" aria-hidden>
            {fan.map((s, i) => (
              <div key={s.id} className="absolute top-1/2 w-[44%]" style={{ left: `${i * 28}%`, zIndex: i === 1 ? 3 : 1, transform: `translateY(calc(-50% + ${i === 1 ? -20 : 14}px))` }}>
                <div className="pg-float overflow-hidden rounded-[22px] bg-white shadow-[0_30px_60px_-20px_rgba(0,0,0,.6)] ring-1 ring-white/30" style={{ '--r': `${(i - 1) * 8}deg`, animationDelay: `${-i * 2.3}s` } as CSSProperties}>
                  <SafeImg src={seedStr(s, 'sheetImageUrl')} fallback={s.imageUrl} alt="" className="aspect-[3/4] w-full object-cover object-top" loading="eager" />
                </div>
              </div>
            ))}
          </div>
        }
      >
        <Pill href="#varieties" variant="gold">See all varieties</Pill>
        <Pill href={waLink('Hello Indus Crop Care, I want INDAS hybrid seed details.')} external variant="ghost"><WaIcon /> Seed enquiry</Pill>
      </PageHero>

      <section id="varieties" className="mx-auto max-w-[1320px] scroll-mt-24 px-4 py-14 sm:px-6 md:py-20 lg:px-10">
        <SectionTitle eyebrow="Choose your crop" title="Six crops," accent="17 hybrids." sub="Every variety with its Telugu name, harvest days and field details." />
        <div className="pg-noscroll -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filter by crop">
          <CropChip active={!crop} onClick={() => setParams({}, { replace: true, preventScrollReset: true })} en="All crops" n={seeds.length} />
          {crops.map(([c, v]) => (
            <CropChip key={c} active={crop === c} te={v.te} en={c} n={v.n}
              onClick={() => setParams(crop === c ? {} : { crop: slugify(c) }, { replace: true, preventScrollReset: true })} />
          ))}
        </div>
        <p className="mt-6 text-right text-[14px] font-semibold text-ink/70" aria-live="polite"><span className="text-ink">{pad2(list.length)}</span> / {seeds.length}</p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
          {list.map((s, i) => <Reveal key={s.id} delay={(i % 4) * 60} className="h-full"><SeedCard s={s} /></Reveal>)}
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-4 pb-20 sm:px-6 lg:px-10">
        <Reveal className="relative overflow-hidden rounded-[32px] bg-leaf-900 text-white">
          <img src="/images/gallery/indus-field-chilli-foliage-trial.jpg" alt="Chilli crop stand in an Indus field trial, Adilabad" className="absolute inset-0 h-full w-full object-cover opacity-45" loading="lazy" />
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
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-all duration-300 ${active ? 'bg-leaf-700 text-white shadow-[0_8px_18px_-8px_rgba(12,26,18,.5)]' : 'bg-white text-ink/75 ring-1 ring-ink/10 hover:ring-ink/25'}`}>
      {te && <span className="pg-telugu">{te.split('/')[0].trim()}</span>}
      <span className={te ? (active ? 'text-white/75' : 'text-ink/70') : ''}>{en}</span>
      <span className={`rounded-full px-2 py-0.5 text-[11.5px] ${active ? 'bg-white/20' : 'bg-paper text-ink/70'}`}>{n}</span>
    </button>
  )
}
