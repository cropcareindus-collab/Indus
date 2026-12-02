import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { cn } from '../ui/cn'
import { WhatsAppIcon, PhoneIcon } from '../ui/Button'
import { waLink } from '../../lib/data'
import { Icon } from './Icons'
import { CARE_TEL } from './intro-state'

/** Back-to-top with a scroll-progress ring + floating mobile action bar (only after the hero). */
export default function Floating() {
  const { pathname } = useLocation()
  const [p, setP] = useState(0)
  const [pastHero, setPastHero] = useState(false)
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight
        setP(max > 0 ? Math.min(1, scrollY / max) : 0)
        setPastHero(scrollY > innerHeight * (pathname === '/' ? 0.85 : 0.35))
      })
    }
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [pathname])
  const C = 2 * Math.PI * 22
  const toTop = () => {
    const l = (window as unknown as { __lenis?: { scrollTo: (n: number) => void } }).__lenis
    if (l) l.scrollTo(0); else window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <>
      <button type="button" onClick={toTop} aria-label="Back to top"
        className={cn('fixed right-4 z-40 hidden size-14 place-items-center lg:grid rounded-full bg-white text-leaf-800 shadow-[0_12px_30px_-12px_rgba(12,26,18,.45)] transition-[opacity,transform] duration-500 bottom-[92px] lg:bottom-6 lg:right-6',
          pastHero ? 'opacity-100' : 'pointer-events-none translate-y-4 opacity-0')}>
        <svg viewBox="0 0 50 50" className="absolute inset-0 size-full -rotate-90" aria-hidden>
          <circle cx="25" cy="25" r="22" fill="none" stroke="rgba(31,109,66,.15)" strokeWidth="3" />
          <circle cx="25" cy="25" r="22" fill="none" stroke="#00a658" strokeWidth="3" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - p)} />
        </svg>
        <Icon name="up" className="size-5" />
      </button>
      <div className={cn('fixed inset-x-3 z-40 flex gap-2 rounded-full border border-black/[.06] bg-white/90 p-1.5 shadow-[0_14px_40px_-14px_rgba(12,26,18,.45)] backdrop-blur-xl transition-[opacity,transform] duration-500 lg:hidden bottom-[max(12px,env(safe-area-inset-bottom))]',
        pastHero ? 'opacity-100' : 'pointer-events-none translate-y-6 opacity-0')}>
        <a href={waLink('Hello Indus Crop Care, I need advice for my crop.', pathname)} target="_blank" rel="noopener noreferrer" className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#137a3c] text-[15px] font-semibold text-white"><WhatsAppIcon className="size-5" />WhatsApp</a>
        <a href={CARE_TEL} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ink text-[15px] font-semibold text-white"><PhoneIcon className="size-5" />Call</a>
        <button type="button" onClick={toTop} aria-label="Back to top" className="grid size-12 shrink-0 place-items-center rounded-full bg-leaf-50 text-leaf-800"><Icon name="up" className="size-5" /></button>
      </div>
    </>
  )
}
