import { useEffect, useRef, useState } from 'react'
import { markIntroDone, markIntroPortal } from './intro-state'
import { liteMedia } from '../home/hooks'

const KEY = 'icc-intro-seen'
// impact point (seed top) in the seed-drop image, as fractions of the 16:9 frame
const IMPACT = { x: 0.476, y: 0.62 }

function shouldPlay() {
  try {
    if (location.pathname !== '/') return false
    if (new URLSearchParams(location.search).has('intro')) return true
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    if (sessionStorage.getItem(KEY)) return false
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (nav && (nav.type === 'reload' || nav.type === 'back_forward')) return false
    return true
  } catch { return false }
}

/** One continuous camera move: a dew drop falls on a seed -> golden ripple / sprout -> a portal opens from the seed
 *  onto the hero field, while the Indus emblem settles into the header logo. ≤2.5 s, once per session, skippable. */
export default function Intro() {
  const [play] = useState(shouldPlay)
  const [gone, setGone] = useState(!play)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // the static HTML still (#icc-still, painted before React = the LCP) hands over once our own still is decoded
    const dropStill = () => document.getElementById('icc-still')?.remove()
    if (!play) { dropStill(); markIntroDone(); return }
    try { sessionStorage.setItem(KEY, '1') } catch { /* private mode */ }
    let killed = false
    let tl: { kill: () => void } | null = null
    const finish = () => { dropStill(); if (killed) return; killed = true; tl?.kill(); markIntroPortal(); markIntroDone(); setGone(true) }
    const safety = window.setTimeout(finish, 2700)
    const el = root.current!
    const video = el.querySelector<HTMLVideoElement>('.i-video')!
    const own = el.querySelector<HTMLImageElement>('.i-scene picture img')
    ;(own?.decode ? own.decode() : Promise.resolve()).then(() => requestAnimationFrame(dropStill), dropStill)
    // the intro clip takes over when it can play within 350 ms; otherwise the still + CSS drop
    const hasVideo = new Promise<boolean>(res => {
      if (liteMedia()) { res(false); return } // phones / slow data: still + CSS drop, no 1 MB clip
      video.preload = 'auto'; video.src = '/video/v2-intro.mp4'
      const t = setTimeout(() => res(false), 350)
      video.addEventListener('canplay', () => { clearTimeout(t); res(true) }, { once: true })
      video.addEventListener('error', () => { clearTimeout(t); res(false) }, { once: true })
      try { video.currentTime = 1.6 } catch { /* metadata not loaded yet */ }
    })
    Promise.all([import('gsap'), hasVideo]).then(([{ gsap }, vid]) => {
      if (killed) return
      const q = gsap.utils.selector(el)
      const scene = q('.i-scene')[0] as HTMLElement
      const mask = q('.i-mask')[0] as HTMLElement
      const ring = q('.i-ring')[0] as HTMLElement
      const em = q('.i-emblem')[0] as HTMLElement
      const hit = (q('.i-hit')[0] as HTMLElement).getBoundingClientRect()
      const px = hit.left, py = hit.top
      const maxR = Math.hypot(Math.max(px, innerWidth - px), Math.max(py, innerHeight - py)) * 1.04
      const P = { r: 0 }
      const setR = () => {
        const g = `radial-gradient(circle at ${px}px ${py}px, transparent ${P.r}px, #000 ${P.r + 1.5}px)`
        mask.style.webkitMaskImage = g; mask.style.maskImage = g
        gsap.set(ring, { scale: Math.max(.001, P.r / maxR) })
      }
      const emSize = em.getBoundingClientRect().width
      ring.style.width = ring.style.height = `${maxR * 2}px`
      gsap.set(ring, { left: px, top: py, xPercent: -50, yPercent: -50, scale: .001 })
      gsap.set(em, { left: px, top: py - 10, xPercent: -50, yPercent: -50, scale: .4, opacity: 0 })
      const t = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish })
      t.to(scene, { scale: 1.07, duration: 1.2, ease: 'none', transformOrigin: `${IMPACT.x * 100}% ${IMPACT.y * 100}%` }, 0)
      let portalAt = 1.0
      if (vid) {
        // clip: 1.6-2.3 s drops land, splash, seed cracks, shoot rises, leaves open ~5.5-6.5 s
        if (video.currentTime < 1.5) video.currentTime = 1.6
        video.playbackRate = 3.2
        video.play().catch(() => {})
        gsap.set(video, { opacity: 1 })
        portalAt = 1.3
        t.fromTo(q('.i-glow'), { opacity: 0, scale: .5 }, { opacity: .55, scale: 1, duration: .4 }, portalAt - .35)
      } else {
        t.set(q('.i-patch'), { opacity: 1 }, .16)
          .set(q('.i-drop'), { opacity: 1 }, .16)
          .to(q('.i-drop'), { y: () => { const d = q('.i-drop')[0] as HTMLElement; const h = (d.parentElement as HTMLElement).getBoundingClientRect().height; return (IMPACT.y * 100 - 9.6 - 34.5) / 100 * h }, scaleY: 1.15, duration: .42, ease: 'power2.in' }, .2)
          .to(q('.i-drop'), { scaleX: 2, scaleY: .25, opacity: 0, duration: .12, transformOrigin: '50% 100%' }, .62)
          .fromTo(q('.i-ripple'), { scale: .15, opacity: .95 }, { scale: 3.2, opacity: 0, duration: .75, stagger: .09, ease: 'power2.out' }, .62)
          .fromTo(q('.i-spark'), { y: 0, x: 0, opacity: 1, scale: 1 }, { y: (k: number) => -30 - (k % 3) * 16, x: (k: number) => (k - 2.5) * 22, opacity: 0, scale: .4, duration: .5, ease: 'power2.out' }, .62)
          .fromTo(q('.i-glow'), { opacity: 0, scale: .4 }, { opacity: 1, scale: 1.1, duration: .3 }, .62)
      }
      t.to(em, { opacity: 1, scale: 1, duration: .32, ease: 'back.out(1.7)' }, portalAt - .25)
        .add(() => markIntroPortal(), portalAt)
        .to(P, { r: maxR, duration: .85, ease: "power2.in", onUpdate: setR }, portalAt)
        .fromTo(ring, { opacity: 1 }, { opacity: 0, duration: .85, ease: "power2.in" }, portalAt)
        .to(scene, { scale: 2.3, duration: .85, ease: "power2.in" }, portalAt)
      const logo = document.getElementById('icc-header-logo')
      if (logo) {
        const lr = logo.getBoundingClientRect()
        const s = Math.max(.12, lr.height / emSize)
        t.to(em, { x: lr.left + lr.height / 2 - px, y: lr.top + lr.height / 2 - (py - 10), scale: s, duration: .6, ease: 'power3.inOut' }, portalAt + .08)
          .to(em, { opacity: 0, duration: .18 }, '>-.05')
      } else t.to(em, { opacity: 0, duration: .3 }, portalAt + .3)
      tl = t
    }).catch(finish)
    const skip = (e: KeyboardEvent) => { if (e.key === 'Escape') finish() }
    addEventListener('keydown', skip)
    return () => { clearTimeout(safety); removeEventListener('keydown', skip) }
  }, [play])

  if (gone) return null
  const skipNow = () => { markIntroPortal(); markIntroDone(); setGone(true) }
  const at = { left: `${IMPACT.x * 100}%`, top: `${IMPACT.y * 100}%` }
  return (
    <div ref={root} className="fixed inset-0 z-[90] overflow-hidden" role="presentation">
      <div className="i-mask absolute inset-0 overflow-hidden bg-[#1a120a]">
        {/* 16:9 frame that always covers the viewport; everything inside is placed in % of the photo */}
        <div className="i-scene absolute left-1/2 top-1/2 h-[max(100vh,56.25vw)] w-[max(100vw,177.78vh)] -translate-x-1/2 -translate-y-1/2">
          <picture>
            <source media="(max-width: 767px)" srcSet="/media/v2/seed-drop-900.webp" />
            <img src="/media/v2/seed-drop-1920.webp" alt="" className="absolute inset-0 size-full object-cover" fetchPriority="high" />
          </picture>
          <video className="i-video absolute inset-0 size-full object-cover opacity-0" muted playsInline preload="none" aria-hidden="true" />
          {/* bokeh patch that hides the photo's hanging drop once the animated drop takes over */}
          <div className="i-patch absolute left-[45%] top-[21%] h-[26%] w-[8.6%] overflow-hidden opacity-0 blur-[1.5px] [mask-image:radial-gradient(closest-side,#000_62%,transparent)]">
            <img src="/media/v2/seed-drop-900.webp" alt="" className="absolute max-w-none" style={{ width: `${100 / .086}%`, height: `${100 / .26}%`, left: `${-(.355 / .086) * 100}%`, top: `${-(.21 / .26) * 100}%` }} />
          </div>
          <div className="i-drop absolute left-[49.2%] top-[34.5%] h-[9.6%] w-[3.3%] -translate-x-1/2 opacity-0" style={{
            borderRadius: '50% 50% 50% 50% / 62% 62% 38% 38%',
            background: 'radial-gradient(circle at 36% 30%, rgba(255,255,255,.95) 0 7%, rgba(255,248,225,.45) 16%, rgba(170,190,120,.18) 46%, rgba(255,205,110,.55) 82%, rgba(255,250,230,.85) 100%)',
            boxShadow: 'inset 0 -6px 12px rgba(255,190,80,.45), 0 0 18px rgba(255,220,150,.35)',
          }} />
          <span className="i-hit absolute" style={at} />
          <div className="i-glow pointer-events-none absolute size-[26%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,214,120,.95),rgba(242,183,5,.35)_45%,transparent)] opacity-0 mix-blend-screen" style={at} />
          {[0, 1, 2].map(k => <span key={k} className="i-ripple pointer-events-none absolute h-[3%] w-[9%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-[#ffe3a6] opacity-0 shadow-[0_0_14px_rgba(255,214,120,.7)]" style={at} />)}
          {[0, 1, 2, 3, 4, 5].map(k => <span key={k} className="i-spark pointer-events-none absolute size-[.7%] rounded-full bg-[#fff6dc] opacity-0 shadow-[0_0_8px_#ffd37a]" style={{ left: at.left, top: `${IMPACT.y * 100 - 1}%` }} />)}
        </div>
      </div>
      {/* golden rim of the portal */}
      <div className="i-ring pointer-events-none absolute rounded-full border-2 border-[#ffd98a] shadow-[0_0_40px_10px_rgba(255,200,90,.45),inset_0_0_40px_10px_rgba(255,200,90,.35)]" style={{ width: 0, height: 0 }} />
      <img className="i-emblem pointer-events-none absolute size-[120px] object-contain opacity-0 drop-shadow-[0_0_24px_rgba(255,214,120,.9)] md:size-[150px]" src="/images/branding/indus/indus-emblem-transparent.png" alt="" width={240} height={240} />
      <button type="button" onClick={skipNow} className="absolute bottom-6 right-6 h-11 rounded-full bg-white/90 px-5 text-sm font-semibold text-ink shadow-lg backdrop-blur">Skip intro</button>
    </div>
  )
}
