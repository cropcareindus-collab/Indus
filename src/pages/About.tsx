import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { products, seeds, gallery, site, groupOf, waLink } from '../lib/data'
import { useSeo, breadcrumbLd } from '../lib/seo'
import { PageHero, Pill, Reveal, WaIcon, SafeImg, SectionTitle, Arrow, Eyebrow } from '../components/pages/kit'
import { GROUP_ORDER, GROUP_META, groupCounts, slugify } from '../components/catalog/catalog'
import { StudioPack, useCutoutsState } from '../components/catalog/StudioPack'
import { tiltHandlers } from '../components/catalog/ProductCard'

const LEADERS = [
  { name: 'K. Narendranath Dut', qual: 'M. Sc (Ag)', role: 'Managing Director', img: '/images/branding/indus/md-narendranath-dut.webp',
    line: 'Leading technical formulation, scientific crop trial strategy, and corporate governance.' },
  { name: 'K. Anoopkumar', qual: 'B. Sc (Ag), APMP, IIMC Kolkata', role: 'Director, Sales & Marketing', img: '/images/branding/indus/director-anoopkumar.webp',
    line: 'Spearheading pan-India distribution channels, dealer network empowerment, and market growth.' },
]

/** Real phone photo in a fixed frame, with the GPS-camera stamp at the bottom cropped away. */
const photo = (id: string) => `/media/opt/gallery/${id}-800.webp`

export default function About() {
  const counts = useMemo(groupCounts, [])
  const { map: cut, ready } = useCutoutsState()
  const states: string[] = (site.operationalStates ?? []).filter((s: string) => s !== 'Across India')
  const teaser = ['indus-field-agronomist-leaf-exam', 'indus-seminar-mega-canopy', 'indus-dealer-warehouse-stock', 'indus-farmer-crop-chilli-smile', 'indus-conf-lamp-lighting', 'indus-field-paddy-paidipalle']
    .map(id => gallery.find(g => g.id === id)).filter((g): g is NonNullable<typeof g> => !!g)

  // Only facts from the company's own site data (no invented years).
  const timeline = [
    { k: String(site.establishedYear ?? 2009), t: 'Founded in Telangana', d: 'Indus Crop Care Pvt. Ltd. begins, with its registered office at Bhoodhan Pochampally.' },
    { k: 'ISO', t: '9001:2015 certified', d: 'Formulations made under ISO 9001:2015 quality standards.' },
    { k: String(products.length), t: 'Products in 8 groups', d: 'Crop protection, bio stimulants, biofertilizers, water-soluble and organic fertilizers, micronutrients.' },
    { k: String(seeds.length), t: 'INDAS F1 hybrids', d: 'Bitter gourd, cucumber, okra, chilli, tomato and marigold seeds.' },
    { k: String(states.length), t: 'States served', d: `${states.join(', ')}. Annual Conference 2026–27 brought the whole team together.` },
  ]

  useSeo({
    title: 'About Indus Crop Care: Agri-Inputs Since 2009',
    description: 'Indus Crop Care Pvt. Ltd., Telangana: an ISO 9001:2015 certified agri-input company since 2009, making crop protection, plant nutrition, bio products and INDAS F1 hybrid seeds.',
    path: '/about',
    image: '/images/gallery/indus-conf-team-grand-assembly.jpg',
    jsonLd: breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }]),
  })

  return (
    <div className="bg-paper">
      <PageHero
        image="/media/v2/aerial-field-1920.webp" imgPos="38% 50%" video="/video/v2-hero.mp4" ghost="SINCE 2009"
        eyebrow={site.hero?.badgeText ?? 'Over 15 Years of Agri-Input Leadership & Innovation'}
        title="Science for" accent="sustainability."
        crumbs={[{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }]}
        sub={<><span lang="te" className="pg-telugu block text-[20px] font-semibold text-harvest-100">{site.teluguTagline}</span><span className="mt-1 block text-[15px] text-white/80">A promise of trust to every farmer</span></>}
      >
        <Pill to="/products" variant="gold">Explore products</Pill>
        <Pill href={waLink('Hello Indus Crop Care, I would like to know more about your company.')} external variant="ghost"><WaIcon /> Talk to us</Pill>
      </PageHero>

      {/* Story */}
      <section className="container-site grid grid-cols-1 items-center gap-10 py-16 md:py-24 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <Eyebrow>Our story</Eyebrow>
          <p className="mt-5 font-display text-[88px] font-extrabold leading-none tracking-[-0.05em] text-leaf-700 md:text-[128px]">2009<span className="text-harvest-500">.</span></p>
          <p className="mt-5 text-[18px] leading-relaxed text-ink/75">{site.hero?.description}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-ink/65">Part of the {site.parentCompany ?? 'Indus Crop Care Group'}, with a corporate office near the ORR–Vijayawada Highway, Hyderabad, and a registered office at Bhoodhan Pochampally, Telangana.</p>
        </Reveal>
        <Reveal delay={120} className="relative">
          <div className="grid grid-cols-5 gap-3 md:gap-4">
            <div className="col-span-3 aspect-[3/4] overflow-hidden rounded-[26px] shadow-[0_24px_50px_-24px_rgba(12,26,18,.45)]">
              <SafeImg src={photo('indus-field-agronomist-leaf-exam')} alt="Indus agronomist inspecting a crop leaf in the field" className="pg-nostamp w-full object-cover" />
            </div>
            <div className="col-span-2 flex flex-col gap-3 md:gap-4">
              <div className="aspect-square overflow-hidden rounded-[22px]"><SafeImg src={photo('indus-dealer-shelf-showcase')} alt="Indus formulations on a dealer shelf" className="pg-nostamp w-full object-cover" /></div>
              <div className="aspect-square overflow-hidden rounded-[22px]"><SafeImg src={photo('indus-seminar-village-canopy')} alt="Indus farmer awareness seminar in a village" className="pg-nostamp w-full object-cover" /></div>
            </div>
          </div>
          <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 shadow-[0_18px_40px_-16px_rgba(12,26,18,.4)] ring-1 ring-ink/5 md:left-8">
            <img src="/images/branding/indus/indus-emblem-transparent.png" alt="" className="h-11 w-11 object-contain" />
            <span className="text-[14px] font-bold text-ink">{site.isoCertification ?? 'ISO 9001:2015 Certified Company'}</span>
          </div>
        </Reveal>
      </section>

      {/* Timeline over the field */}
      <section className="relative isolate mx-auto max-w-[1440px] overflow-hidden rounded-[36px] text-white md:mx-4 md:rounded-[48px] xl:mx-auto">
        <img src="/media/v2/crops/paddy-1600.webp" srcSet="/media/v2/crops/paddy-800.webp 800w, /media/v2/crops/paddy-1600.webp 1600w" sizes="(max-aspect-ratio: 1/1) 300vw, 100vw" alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(6,40,26,.92)_0%,rgba(6,40,26,.78)_55%,rgba(6,40,26,.9)_100%)]" />
        <div aria-hidden className="pg-ghost absolute -bottom-[.12em] inset-x-0 -z-10 text-center text-[24vw] lg:text-[16vw]">GROWTH</div>
        <div className="container-site py-16 md:py-24 md:max-xl:px-4">
          <Eyebrow light>The Indus journey</Eyebrow>
          <h2 className="mt-5 max-w-[760px] font-display text-[38px] font-extrabold leading-[1] tracking-[-0.04em] md:text-[60px]">From one Telangana village <span className="text-harvest-500">to five states.</span></h2>
          <ol className="pg-tl relative mt-12 grid grid-cols-1 gap-8 lg:grid-cols-5 lg:gap-6">
            {timeline.map((t, i) => (
              <Reveal as="li" key={t.t} delay={i * 110} className="relative pl-16 lg:pl-0 lg:pt-16">
                <span className="absolute left-0 top-0 grid h-12 w-12 place-items-center rounded-full bg-harvest-500 font-display text-[14px] font-extrabold text-ink shadow-[0_0_0_6px_rgba(242,183,5,.22)]">{String(i + 1).padStart(2, '0')}</span>
                <p className="font-display text-[44px] font-extrabold leading-none tracking-[-0.04em] text-white md:text-[52px]">{t.k}</p>
                <p className="mt-2 text-[16px] font-bold text-harvest-100">{t.t}</p>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-white/80">{t.d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* What we make */}
      <section className="container-site py-16 md:py-24">
        <SectionTitle eyebrow="What we make" title="Protect and nourish," accent="crop to crop." sub="Eight product groups plus INDAS hybrid seeds." />
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
          {GROUP_ORDER.map((g, i) => {
            const p = products.find(x => groupOf(x.category) === g && cut[x.slug]) ?? products.find(x => groupOf(x.category) === g)
            return (
              <Reveal key={g} delay={(i % 5) * 60} className="h-full">
                <Link to={`/products?group=${slugify(g)}`} {...tiltHandlers} className="pg-card pg-lift sp-tilt group flex h-full flex-col overflow-hidden p-2.5">
                  {p && (
                    <StudioPack p={p} cut={cut[p.slug]} ready={ready} className="sp-wide">
                      <span className="absolute left-3 top-2.5 z-10 font-display text-[30px] font-extrabold leading-none tracking-[-0.04em] sm:text-[36px]" style={{ color: GROUP_META[g].tint }}>{counts[g]}</span>
                    </StudioPack>
                  )}
                  <p className="px-2 pb-1.5 pt-3 font-display text-[16px] font-extrabold leading-tight text-ink">{g}</p>
                </Link>
              </Reveal>
            )
          })}
          <Reveal delay={180} className="h-full max-md:col-span-2">
            <Link to="/seeds" {...tiltHandlers} className="pg-card pg-lift sp-tilt group flex h-full flex-col overflow-hidden p-2.5">
              <div className="relative aspect-[16/7] overflow-hidden rounded-[18px] bg-harvest-100 md:aspect-[4/3.6]">
                <SafeImg src="/media/v2/veg/chilli.webp" alt="" className="pg-zoom h-full w-full object-cover" />
                <span className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-transparent" />
                <span className="absolute left-3 top-2.5 font-display text-[30px] font-extrabold leading-none text-white sm:text-[36px]">{seeds.length}</span>
              </div>
              <p className="px-2 pb-1.5 pt-3 font-display text-[16px] font-extrabold leading-tight text-ink">INDAS F1 Seeds</p>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Leadership */}
      <section className="relative overflow-hidden rounded-[36px] bg-[radial-gradient(110%_90%_at_10%_0%,#e3f4ea_0%,#f3ebe3_100%)] py-16 md:mx-4 md:rounded-[48px] md:py-24">
        <div className="container-site md:max-[1351px]:px-4">
          <SectionTitle eyebrow="Leadership" title="The people behind" accent="Indus." />
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {LEADERS.map((l, i) => (
              <Reveal key={l.name} delay={i * 120} className="pg-card flex flex-col gap-5 p-5 sm:flex-row sm:items-center md:p-7">
                <img src={l.img} alt={`${l.name}, ${l.role}, Indus Crop Care`} className="h-[220px] w-[200px] shrink-0 rounded-[22px] object-cover object-[center_15%] ring-2 ring-harvest-500/50" loading="lazy" />
                <div className="min-w-0">
                  <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-leaf-700">{l.role}</p>
                  <h3 className="mt-2 font-display text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-ink md:text-[32px]">{l.name}</h3>
                  <p className="mt-1 text-[14px] font-semibold text-soil-700">{l.qual}</p>
                  <p className="mt-4 text-[15.5px] leading-relaxed text-ink/70">{l.line}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Where we work */}
      <section className="container-site grid grid-cols-1 gap-6 py-16 md:py-24 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          <SectionTitle eyebrow="Where we work" title="Five states," accent="one promise." sub="Serving farmers and dealers across South and Central India." />
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {states.map(s => (
              <li key={s} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[15px] font-semibold text-ink shadow-[0_6px_16px_-10px_rgba(12,26,18,.35)] ring-1 ring-ink/5">
                <span className="h-2 w-2 rounded-full bg-leaf-500" aria-hidden />{s}
              </li>
            ))}
            <li className="inline-flex items-center rounded-full bg-leaf-100 px-4 py-2.5 text-[15px] font-semibold text-leaf-800">+ Across India</li>
          </ul>
          <div className="pg-card mt-8 overflow-hidden p-4">
            <p className="px-1 pb-3 text-[12px] font-bold uppercase tracking-[0.14em] text-ink/70">Registrations & memberships</p>
            <div className="overflow-hidden rounded-[16px] bg-white">
              <img src="/images/branding/indus/certifications-bar.png" alt="FCO registered, CIB registered, ISO 9001:2015 certified company, and industry association marks" className="-mt-[2.6%] w-full" loading="lazy" />
            </div>
          </div>
        </Reveal>
        <div className="grid min-w-0 grid-cols-1 gap-4">
          {[
            { t: 'Corporate office', a: site.corporateOfficeAddress, img: photo('indus-conf-hall-delegates') },
            { t: 'Registered office', a: site.registeredOfficeAddress, img: photo('indus-field-paddy-paidipalle') },
          ].map((o, i) => (
            <Reveal key={o.t} delay={i * 120} className="pg-card flex flex-col gap-3 p-3 min-[360px]:flex-row min-[360px]:gap-4">
              <div className="h-36 w-full shrink-0 overflow-hidden rounded-[18px] min-[360px]:h-28 min-[360px]:w-28 sm:h-32 sm:w-40"><SafeImg src={o.img} alt="" className="pg-nostamp w-full object-cover" /></div>
              <div className="min-w-0 py-1 pr-2">
                <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-leaf-700">{o.t}</p>
                <p className="mt-1.5 text-[14.5px] leading-snug text-ink/75 [overflow-wrap:anywhere]">{o.a}</p>
              </div>
            </Reveal>
          ))}
          <Reveal delay={240} className="flex flex-wrap gap-3 pt-2">
            <Pill to="/contact">Visit or call us <Arrow /></Pill>
          </Reveal>
        </div>
      </section>

      {/* Gallery teaser */}
      <section className="container-site pb-20 md:pb-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle eyebrow="In the field" title="Real fields," accent="real farmers." />
          <Pill to="/gallery" variant="outline">Open gallery <Arrow /></Pill>
        </div>
        <div className="mt-10 grid grid-flow-dense auto-rows-[150px] grid-cols-2 gap-3 md:auto-rows-[200px] md:grid-cols-4 md:gap-4">
          {teaser.map((g, i) => (
            <Reveal key={g.id} delay={(i % 4) * 70} className={`${i === 0 ? 'row-span-2' : ''} ${i === 3 ? 'md:col-span-2' : ''} ${i === teaser.length - 1 && teaser.length % 2 === 0 ? 'max-md:col-span-2' : ''} h-full`}>
              <Link to="/gallery" className="group relative block h-full overflow-hidden rounded-[22px]">
                <SafeImg src={photo(g.id)} fallback={g.imageUrl} alt={g.altText ?? g.title} className="pg-zoom pg-nostamp w-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 pt-10 text-[13px] font-semibold leading-snug text-white">{g.title}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  )
}
