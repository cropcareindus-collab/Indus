import { useEffect, useRef, useState } from 'react'
import { markIntroDone } from './intro-state'

const KEY = 'icc-intro-seen'

function shouldPlay() {
  try {
    if (location.pathname !== '/') return false
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    if (sessionStorage.getItem(KEY)) return false
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (nav && (nav.type === 'reload' || nav.type === 'back_forward')) return false
    return true
  } catch { return false }
}

/** Droplet falls on soil -> a seed sprouts two leaves -> they settle into the Indus emblem -> it flies to the header logo. ≤2.5 s. */
export default function Intro() {
  const [play] = useState(shouldPlay)
  const [gone, setGone] = useState(!play)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!play) { markIntroDone(); return }
    try { sessionStorage.setItem(KEY, '1') } catch { /* private mode */ }
    let killed = false
    let tl: { kill: () => void; progress: (n: number) => void } | null = null
    const finish = () => { if (killed) return; killed = true; markIntroDone(); setGone(true) }
    const safety = window.setTimeout(finish, 4000)
    import('gsap').then(({ gsap }) => {
      const el = root.current; if (!el || killed) return
      const q = gsap.utils.selector(el)
      const logo = document.getElementById('icc-header-logo')
      const em = q('.i-emblem')[0] as HTMLElement
      const t = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish })
      t.set(q('.i-leaf'), { scale: 0, transformOrigin: '50% 100%' })
        .set(q('.i-stem'), { strokeDashoffset: 70 })
        .set(em, { opacity: 0, scale: .6 })
        .fromTo(q('.i-drop'), { y: -260, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.in' })
        .to(q('.i-drop'), { scaleY: .3, scaleX: 1.6, opacity: 0, duration: .14, transformOrigin: '50% 100%' })
        .fromTo(q('.i-ripple'), { scale: .2, opacity: .9 }, { scale: 2.4, opacity: 0, duration: .6, stagger: .1, transformOrigin: '50% 50%' }, '<')
        .to(q('.i-stem'), { strokeDashoffset: 0, duration: .35 }, '-=.45')
        .to(q('.i-leaf'), { scale: 1, duration: .4, stagger: .08, ease: 'back.out(2)' }, '-=.15')
        .to(q('.i-sprout'), { opacity: 0, scale: .7, duration: .25, transformOrigin: '50% 80%' }, '+=.05')
        .to(em, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(1.8)' }, '<')
      if (logo) {
        const r = logo.getBoundingClientRect(), e = em.getBoundingClientRect()
        const s = Math.max(.15, r.height / e.height)
        t.to(em, { x: r.left + r.height / 2 - (e.left + e.width / 2), y: r.top + r.height / 2 - (e.top + e.height / 2), scale: s, duration: .5, ease: 'power3.inOut' }, '+=.08')
      }
      t.to(q('.i-bg'), { opacity: 0, duration: .45 }, '-=.42').to(em, { opacity: 0, duration: .15 }, '-=.1')
      tl = t
    }).catch(finish)
    const skip = (e: KeyboardEvent) => { if (e.key === 'Escape') { tl?.progress(1); finish() } }
    addEventListener('keydown', skip)
    return () => { clearTimeout(safety); removeEventListener('keydown', skip) }
  }, [play])

  if (gone) return null
  const skipNow = () => { markIntroDone(); setGone(true) }
  return (
    <div ref={root} className="fixed inset-0 z-[90]" aria-hidden="false" role="presentation">
      <div className="i-bg absolute inset-0 bg-paper">
        <svg aria-hidden viewBox="0 0 1440 400" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-[38%] w-full">
          <defs><linearGradient id="i-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#875026" /><stop offset="1" stopColor="#4a2f1b" /></linearGradient></defs>
          <path d="M0 40 C 240 0 480 60 720 30 S 1200 0 1440 36 L 1440 400 L 0 400 Z" fill="url(#i-soil)" />
        </svg>
      </div>
      <div className="absolute left-1/2 top-[65%] size-[220px] -translate-x-1/2 -translate-y-full">
        <svg viewBox="0 0 220 220" className="absolute inset-0 size-full overflow-visible">
          <defs>
            <radialGradient id="i-dg" cx="35%" cy="35%" r="70%"><stop offset="0" stopColor="#dff6ff" /><stop offset=".45" stopColor="#5cc8f0" /><stop offset="1" stopColor="#1478b8" /></radialGradient>
            <linearGradient id="i-lg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#00a658" /><stop offset="1" stopColor="#1f6d42" /></linearGradient>
          </defs>
          <ellipse className="i-ripple" cx="110" cy="214" rx="26" ry="6" fill="none" stroke="#f3ebe3" strokeWidth="2" />
          <ellipse className="i-ripple" cx="110" cy="214" rx="26" ry="6" fill="none" stroke="#f3ebe3" strokeWidth="1.5" />
          <path className="i-drop" d="M110 168c0 0 -16 20 -16 32a16 16 0 0 0 32 0c0-12-16-32-16-32z" fill="url(#i-dg)" />
          <g className="i-sprout">
            <path className="i-stem" d="M110 214 C 110 190 110 170 110 150" stroke="#1f6d42" strokeWidth="5" strokeLinecap="round" fill="none" strokeDasharray="70" />
            <path className="i-leaf" d="M110 156 C 86 156 66 140 62 112 C 92 112 110 130 110 156z" fill="url(#i-lg)" />
            <path className="i-leaf" d="M110 150 C 132 150 154 132 158 100 C 126 102 110 122 110 150z" fill="url(#i-lg)" />
          </g>
        </svg>
        <img className="i-emblem absolute left-1/2 top-1/2 size-[150px] -translate-x-1/2 -translate-y-1/2 opacity-0" src="/images/branding/indus/indus-emblem-transparent.png" alt="" width={240} height={240} />
      </div>
      <button type="button" onClick={skipNow} className="absolute bottom-6 right-6 h-11 rounded-full bg-white/90 px-5 text-sm font-semibold text-ink shadow-lg backdrop-blur">Skip intro</button>
    </div>
  )
}
