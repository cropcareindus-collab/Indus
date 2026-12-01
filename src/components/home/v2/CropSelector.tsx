import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { products, seeds, groupOf } from '../../../lib/data'
import { ArrowIcon, cn } from '../../ui'

type Crop = { key: string; en: string; te: string; teRead: string; seedCat?: string; combo?: string }
const CROPS: Crop[] = [
  { key: 'paddy', en: 'Paddy', te: 'వరి', teRead: 'Vari', combo: 'indus-dharthi-combo-paddy' },
  { key: 'cotton', en: 'Cotton', te: 'పత్తి', teRead: 'Patti', combo: 'indus-dharthi-combo-cotton' },
  { key: 'chilli', en: 'Chilli', te: 'మిరప', teRead: 'Mirapa', seedCat: 'Chilli', combo: 'indus-dharthi-combo-chilli' },
  { key: 'maize', en: 'Maize', te: 'మొక్కజొన్న', teRead: 'Mokkajonna' },
  { key: 'tomato', en: 'Tomato', te: 'టమాట', teRead: 'Tamata', seedCat: 'Tomato' },
  { key: 'okra', en: 'Okra', te: 'బెండ', teRead: 'Benda', seedCat: 'Okra' },
]
const GROUPS: { g: string; short: string }[] = [
  { g: 'Insecticides', short: 'Insecticides' },
  { g: 'Fungicides & Bactericides', short: 'Fungicides' },
  { g: 'Herbicides', short: 'Herbicides' },
  { g: 'Micronutrients', short: 'Micronutrients' },
  { g: 'Water-Soluble Fertilizers', short: 'Water-Soluble Fertilizers' },
  { g: 'Biofertilizers', short: 'Biofertilizers' },
  { g: 'Bio Stimulants & PGR', short: 'Bio Stimulants' },
]
const count = (g: string) => products.filter(p => groupOf(p.category) === g).length

export function CropSelector() {
  const [i, setI] = useState(0)
  const c = CROPS[i]
  const crops = seeds.filter(s => c.seedCat && s.category === c.seedCat)
  const combo = c.combo ? products.find(p => p.slug === c.combo) : undefined
  return (
    <section aria-labelledby="crop-h" className="relative overflow-hidden bg-[#0b140d] text-white">
      {/* full-bleed crop scene, crossfades */}
      <div aria-hidden className="absolute inset-0">
        {CROPS.map((x, k) => (
          <picture key={x.key}>
            <source media="(max-width: 560px)" srcSet={`/media/v2/crops/${x.key}-m.webp`} />
            <img src={`/media/v2/crops/${x.key}-1600.webp`} srcSet={`/media/v2/crops/${x.key}-800.webp 800w, /media/v2/crops/${x.key}-1600.webp 1600w`} sizes="100vw" alt="" loading="lazy" decoding="async"
              className="absolute inset-0 size-full object-cover transition-[opacity,transform] duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
              style={{ opacity: k === i ? 1 : 0, transform: k === i ? 'scale(1)' : 'scale(1.05)' }} />
          </picture>
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,16,9,.72),rgba(5,16,9,.2)_38%,rgba(5,16,9,.78))] lg:bg-[linear-gradient(90deg,rgba(5,16,9,.78),rgba(5,16,9,.25)_50%,rgba(5,16,9,.55))]" />
      </div>

      <div className="container-site relative grid min-h-[min(88svh,820px)] gap-8 py-20 lg:grid-cols-[1.1fr_.9fr] lg:items-center lg:py-24">
        <div>
          <p className="text-[13px] font-bold uppercase tracking-[.22em] text-harvest-500">Choose your crop <span lang="te" className="font-telugu normal-case tracking-normal text-white/80">· మీ పంట ఎంచుకోండి</span></p>
          <h2 id="crop-h" className="mt-4 font-display text-[clamp(2.6rem,6vw,5.4rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-balance">
            <AnimatePresence mode="wait">
              <motion.span key={c.key} className="block" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: .4 }}>
                {c.en}<span className="text-harvest-500">.</span> <span lang="te" className="font-telugu text-[.62em] font-bold text-white/90">{c.te}</span>
              </motion.span>
            </AnimatePresence>
          </h2>
          <div role="tablist" aria-label="Crops" className="mt-8 flex flex-wrap gap-2">
            {CROPS.map((x, k) => (
              <button key={x.key} role="tab" type="button" aria-selected={k === i} onClick={() => setI(k)}
                className={cn('inline-flex h-12 items-center gap-2 rounded-full border px-4 text-[15px] font-bold transition-all',
                  k === i ? 'border-white bg-white text-ink shadow-[0_10px_30px_-10px_rgba(0,0,0,.6)]' : 'border-white/25 bg-black/25 text-white backdrop-blur-md hover:border-white/60')}>
                <img src={`/media/v2/crops/${x.key}-m.webp`} alt="" aria-hidden loading="lazy" className="size-7 rounded-full object-cover" />
                {x.en} <span lang="te" className={cn('font-telugu text-[13px] font-semibold', k === i ? 'text-leaf-700' : 'text-white/75')}>{x.te}</span>
              </button>
            ))}
          </div>
        </div>

        {/* glass panel */}
        <AnimatePresence mode="wait">
          <motion.div key={c.key} role="tabpanel" aria-label={`Ranges for ${c.en} growers`}
            initial={{ opacity: 0, y: 24, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .4, ease: [.2, .8, .2, 1] }}
            className="rounded-[24px] border border-white/20 bg-white/[.1] p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,.7)] backdrop-blur-xl sm:p-7">
            <p className="font-display text-xl font-extrabold leading-[1.05] tracking-[-0.02em]">Ranges for {c.en.toLowerCase()} growers</p>
            <p className="mt-1 text-sm text-white/70">By product category. Ask our crop experts which one fits your field.</p>
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {GROUPS.map(x => (
                <li key={x.g} className="sm:last:odd:col-span-2">
                  <Link to={`/products?group=${encodeURIComponent(x.g)}`} className="group flex h-12 items-center justify-between rounded-full border border-white/15 bg-black/25 pl-4 pr-1.5 text-[15px] font-semibold transition-colors hover:bg-white hover:text-ink">
                    <span>{x.short}</span>
                    <span className="flex items-center gap-2"><span className="text-xs font-bold tabular-nums text-white/60 group-hover:text-ink/60">{count(x.g)}</span><span className="grid size-9 place-items-center rounded-full bg-white/15 group-hover:bg-harvest-500"><ArrowIcon /></span></span>
                  </Link>
                </li>
              ))}
            </ul>
            {(combo || crops.length > 0) && (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/15 pt-5">
                {combo && <Link to={`/products/${combo.slug}`} className="inline-flex h-11 items-center rounded-full bg-harvest-500 px-4 text-sm font-bold text-ink">{combo.name.replace(/^INDUS /, 'Indus ').replace(/DHARTHI COMBO/, 'Dharthi Combo')}</Link>}
                {crops.length > 0 && <span className="text-sm font-semibold text-white/80">INDAS F1 seeds:</span>}
                {crops.map(s => <Link key={s.slug} to={`/seeds/${s.slug}`} className="inline-flex h-11 items-center rounded-full border border-white/30 bg-white/10 px-4 text-sm font-bold hover:bg-white hover:text-ink">{s.code}</Link>)}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
