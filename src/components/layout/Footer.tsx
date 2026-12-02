import { Link, useLocation } from 'react-router-dom'
import { WhatsAppIcon, PhoneIcon } from '../ui/Button'
import { waLink, site, telHref } from '../../lib/data'
import { useLive } from '../../lib/live'
import { Icon } from './Icons'

const GROUPS = ['Insecticides', 'Herbicides', 'Fungicides & Bactericides', 'Micronutrients', 'Water-Soluble Fertilizers', 'Organic Fertilizers', 'Biofertilizers', 'Bio Stimulants & PGR']

export default function Footer() {
  useLive()
  const { pathname } = useLocation()
  const phone = site.phoneSecondary ?? '+91 88860 69143', tel = site.telephone ?? '040-24110478', email = site.email ?? 'info@induscropcare.com'
  return (
    <footer className="relative overflow-hidden bg-leaf-950 text-white">
      {/* soil-edge top */}
      <svg aria-hidden viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 -top-px h-10 w-full text-paper"><path fill="currentColor" d="M0 0h1440v22c-120 18-240 30-380 20S820 10 680 20 420 52 260 44 60 18 0 26z" /></svg>
      <div className="container-site pt-24">
        {/* Big wordmark band */}
        <div className="border-b border-white/10 pb-10">
          <p className="font-display text-[clamp(3rem,13vw,11rem)] font-extrabold leading-[.85] tracking-[-0.05em] text-white">
            Indus<span className="text-leaf-500">.</span>
          </p>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <p lang="te" className="font-telugu text-[clamp(1.15rem,2.4vw,1.75rem)] font-semibold text-harvest-500">{site.teluguTagline ?? 'రైతన్నకు భరోసా.. ఇండస్ ఉత్పాదనలు'}</p>
            <p className="text-sm uppercase tracking-[.22em] text-white/70">Science For Sustainability</p>
          </div>
        </div>

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.3fr_1fr]">
          <div>
            <img src="/images/branding/indus/indus-logo.png" alt="Indus Crop Care" className="h-12 w-auto rounded-xl bg-white px-2 py-1" loading="lazy" />
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-white/75">Indus Crop Care Pvt. Ltd., part of Indus Crop Care Group. Agri-inputs since 2009. ISO 9001:2015 certified company.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href={waLink('Hello Indus Crop Care', pathname)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#137a3c] px-5 text-sm font-semibold"><WhatsAppIcon className="size-[18px]" />WhatsApp</a>
              <a href={telHref(tel)} className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold hover:bg-white/10"><PhoneIcon className="size-[18px]" />Call</a>
            </div>
          </div>
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-[.18em] text-white/60">Product groups</h3>
            <ul className="mt-2 text-[15px] lg:mt-4 lg:space-y-2.5">
              {GROUPS.map(g => <li key={g}><Link className="inline-flex min-h-11 items-center text-white/85 hover:text-harvest-500 lg:min-h-0" to={`/products?group=${encodeURIComponent(g)}`}>{g}</Link></li>)}
              <li><Link className="inline-flex min-h-11 items-center text-white/85 hover:text-harvest-500 lg:min-h-0" to="/seeds">INDAS F1 Hybrid Seeds</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-[.18em] text-white/60">Offices</h3>
            <div className="mt-4 space-y-5 text-[15px] leading-relaxed text-white/80">
              <p><span className="mb-1 flex items-center gap-2 font-semibold text-white"><Icon name="pin" className="size-4 text-leaf-500" />Corporate office</span>{site.corporateOfficeAddress ?? 'Apple Avenues, Plot No. 50, Peddaamberpet, Near ORR–Vijayawada Highway, Beside Indian Oil Petrol Pump, 501505'}</p>
              <p><span className="mb-1 flex items-center gap-2 font-semibold text-white"><Icon name="pin" className="size-4 text-leaf-500" />Registered office</span>Sy. No. 627/E1, D. No. 17-88/3, Narayanagiri Road, Bhoodhan Pochampally (V&amp;M), Yadadri Bhuvanagiri Dist, Telangana 508284</p>
            </div>
          </div>
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-[.18em] text-white/60">Reach us</h3>
            <ul className="mt-4 space-y-3 text-[15px] text-white/85">
              <li><a className="hover:text-harvest-500" data-testid="footer-phone" href={telHref(phone)}>{phone}<span className="block text-xs text-white/60">Customer care / WhatsApp</span></a></li>
              <li><a className="hover:text-harvest-500" href={telHref(tel)}>{tel}<span className="block text-xs text-white/60">Telephone</span></a></li>
              <li><a className="hover:text-harvest-500" href={`mailto:${email}`}>{email}</a></li>
            </ul>
            <h3 className="mt-8 font-display text-sm font-bold uppercase tracking-[.18em] text-white/60">Explore</h3>
            <ul className="mt-1 flex flex-wrap gap-x-5 text-[15px] lg:mt-3 lg:gap-x-4 lg:gap-y-2">
              {[['About', '/about'], ['Gallery', '/gallery'], ['Contact', '/contact']].map(([l, t]) => <li key={t}><Link className="inline-flex min-h-11 items-center text-white/85 hover:text-harvest-500 lg:min-h-0" to={t}>{l}</Link></li>)}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 py-7 pb-28 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between lg:pb-7">
          <p>© {new Date().getFullYear()} Indus Crop Care Pvt. Ltd. All rights reserved.</p>
          <p>Designed &amp; developed by <a href="https://thedreamteamservices.com" target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline decoration-leaf-500 underline-offset-4 hover:text-harvest-500">Dream Team Services</a></p>
        </div>
      </div>
    </footer>
  )
}
