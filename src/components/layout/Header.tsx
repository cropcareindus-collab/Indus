import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { cn } from '../ui/cn'
import { WhatsAppIcon, PhoneIcon } from '../ui/Button'
import { waLink } from '../../lib/data'
import { Icon } from './Icons'
import { NAV, CARE_TEL } from './intro-state'

export default function Header() {
  const { pathname, key } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const overHero = pathname === '/' && !scrolled

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => { setOpen(false) }, [key])

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 pt-3 sm:pt-4">
        {/* the pill sits 9px (8px padding + 1px border) outside the shared content box, so the logo and the last button line up with every section's content edges */}
        <div className="container-site"><div className={cn(
          '-mx-[9px] flex h-16 items-center justify-between gap-3 rounded-full pl-2 pr-2 transition-[background-color,box-shadow,border-color] duration-500',
          overHero ? 'border border-white/20 bg-black/10 backdrop-blur-md' : 'border border-black/[.06] bg-white/85 shadow-[0_10px_30px_-18px_rgba(12,26,18,.35)] backdrop-blur-xl',
        )}>
          <Link to="/" aria-label="Indus Crop Care home" className="flex h-12 shrink-0 items-center rounded-full bg-white px-3 shadow-[0_2px_10px_-4px_rgba(0,0,0,.2)]"
            onClick={e => { if (pathname === '/') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) } }}>
            <img id="icc-header-logo" src="/images/branding/indus/indus-logo.png" alt="Indus Crop Care" width={730} height={330} className="h-10 w-auto sm:h-11" />
          </Link>
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map(n => (
                <li key={n.to}>
                  <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => cn(
                    'relative rounded-full px-4 py-2 text-[15px] font-semibold transition-colors',
                    overHero ? (isActive ? 'bg-white/20 text-white' : 'text-white/90 hover:bg-white/10') : (isActive ? 'bg-leaf-100 text-leaf-800' : 'text-ink/75 hover:bg-black/5 hover:text-ink'),
                  )}>{n.label}</NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <a href={waLink('Hello Indus Crop Care, I would like to know more about your products.', pathname)} target="_blank" rel="noopener noreferrer"
              className="hidden h-11 items-center gap-2 rounded-full bg-[#137a3c] px-5 text-[15px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(22,138,69,.9)] transition hover:-translate-y-0.5 sm:inline-flex">
              <WhatsAppIcon className="size-[18px]" /> WhatsApp
            </a>
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}
              className={cn('grid size-12 place-items-center rounded-full lg:hidden', overHero ? 'bg-white/15 text-white' : 'bg-ink text-white')}>
              <Icon name="menu" className="size-6" />
            </button>
          </div>
        </div></div>
      </header>
      {open && createPortal(<MenuSheet onClose={() => setOpen(false)} />, document.body)}
    </>
  )
}

function MenuSheet({ onClose }: { onClose: () => void }) {
  const { pathname } = useLocation()
  useEffect(() => {
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k)
    return () => { document.documentElement.style.overflow = prev; window.removeEventListener('keydown', k) }
  }, [onClose])
  return (
    <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-paper" style={{ animation: 'icc-sheet .45s cubic-bezier(.2,.8,.2,1)' }}>
      <style>{`@keyframes icc-sheet{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}@keyframes icc-tile{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}`}</style>
      <div className="flex items-center justify-between px-4 pt-4">
        <img src="/images/branding/indus/indus-logo.png" alt="Indus Crop Care" className="h-10 w-auto" />
        <button type="button" onClick={onClose} aria-label="Close menu" autoFocus className="grid size-12 place-items-center rounded-full bg-ink text-white">
          <Icon name="close" className="size-6" />
        </button>
      </div>
      <p lang="te" className="px-5 pt-5 font-telugu text-[15px] font-semibold text-soil-600">రైతన్నకు భరోసా.. ఇండస్ ఉత్పాదనలు</p>
      <ul className="grid gap-2.5 px-4 pt-4">
        {NAV.map((n, i) => {
          const active = n.to === '/' ? pathname === '/' : pathname.startsWith(n.to)
          return (
            <li key={n.to} style={{ animation: `icc-tile .5s ${80 + i * 45}ms both cubic-bezier(.2,.8,.2,1)` }}>
              <Link to={n.to} onClick={onClose} className={cn('flex items-center gap-4 rounded-[22px] border p-3 pr-4 transition-colors',
                active ? 'border-leaf-600/30 bg-leaf-50' : 'border-black/[.06] bg-white shadow-[0_6px_20px_-14px_rgba(12,26,18,.35)]')}>
                <span className={cn('grid size-12 shrink-0 place-items-center rounded-2xl', active ? 'bg-leaf-700 text-white' : 'bg-leaf-100 text-leaf-700')}>
                  <Icon name={n.icon} className="size-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg font-bold text-ink">{n.label}</span>
                  <span className="block text-sm text-ink/60">{n.note}</span>
                </span>
                <Icon name="chevron" className="size-5 text-ink/70" />
              </Link>
            </li>
          )
        })}
      </ul>
      <div className="mt-auto grid grid-cols-2 gap-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]" style={{ animation: 'icc-tile .5s 380ms both cubic-bezier(.2,.8,.2,1)' }}>
        <a href={waLink('Hello Indus Crop Care, I would like to know more about your products.', pathname)} target="_blank" rel="noopener noreferrer"
          className="flex flex-col gap-3 rounded-[22px] bg-[#137a3c] p-4 text-white">
          <WhatsAppIcon className="size-7" /><span className="font-display text-base font-bold leading-tight">WhatsApp<br /><span className="text-sm font-medium text-white/85">+91 88860 69143</span></span>
        </a>
        <a href={CARE_TEL} className="flex flex-col gap-3 rounded-[22px] bg-ink p-4 text-white">
          <PhoneIcon className="size-7" /><span className="font-display text-base font-bold leading-tight">Call us<br /><span className="text-sm font-medium text-white/80">Customer care</span></span>
        </a>
      </div>
    </div>
  )
}
