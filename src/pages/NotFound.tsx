import { useSeo } from '../lib/seo'
import { Pill, WaIcon, Leaf } from '../components/pages/kit'
import { waLink } from '../lib/data'
import { useLocation } from 'react-router-dom'

export default function NotFound({ what = 'page' }: { what?: 'page' | 'product' | 'seed' }) {
  const { pathname } = useLocation()
  useSeo({ title: 'Page not found', description: 'This page could not be found on the Indus Crop Care website.', path: pathname, noindex: true })
  return (
    <div className="relative isolate flex min-h-[86svh] items-center overflow-hidden rounded-b-[36px] bg-[radial-gradient(110%_80%_at_50%_0%,#e3f4ea_0%,#fbfaf6_65%)] px-4 pb-16 pt-32 md:rounded-b-[56px]">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 select-none text-center font-display text-[38vw] font-extrabold leading-none tracking-[-0.06em] text-leaf-700/[0.07]">404</div>
      <div className="mx-auto max-w-[640px] text-center">
        <div className="relative mx-auto h-28 w-28">
          <span className="absolute inset-0 rounded-full bg-soil-100" />
          <Leaf className="pg-float absolute left-1/2 top-3 h-16 w-16 -translate-x-1/2 text-leaf-600" />
          <span className="absolute bottom-5 left-1/2 h-3 w-14 -translate-x-1/2 rounded-full bg-soil-600/80" />
        </div>
        <h1 className="mt-8 font-display text-[44px] font-extrabold leading-[1] tracking-[-0.035em] text-ink md:text-[64px]">
          This {what} hasn’t <span className="text-leaf-700">sprouted</span> yet.
        </h1>
        <p className="mx-auto mt-4 max-w-[460px] text-[17px] leading-relaxed text-ink/65">
          The link may be old or mistyped. Explore our products and seeds, or ask our team on WhatsApp.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Pill to="/">Go to home</Pill>
          <Pill to={what === 'seed' ? '/seeds' : '/products'} variant="outline">{what === 'seed' ? 'See all seeds' : 'See all products'}</Pill>
          <Pill href={waLink(`Hello Indus Crop Care, I could not find: ${pathname}`)} external variant="outline"><WaIcon /> WhatsApp</Pill>
        </div>
      </div>
    </div>
  )
}
