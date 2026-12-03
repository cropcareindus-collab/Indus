import { Component, useEffect, type ReactNode } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import Floating from './Floating'
import Intro from './Intro'

type LenisLike = { raf: (t: number) => void; scrollTo: (n: number, o?: { immediate?: boolean }) => void; on: (e: string, f: () => void) => void; destroy: () => void }
declare global { interface Window { __lenis?: LenisLike } }

/** Reload once when a lazy chunk fails after a redeploy. */
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (e) => {
    try {
      if (!sessionStorage.getItem('icc-reloaded')) { sessionStorage.setItem('icc-reloaded', '1'); e.preventDefault(); location.reload() }
    } catch { /* ignore */ }
  })
}

class Boundary extends Component<{ children: ReactNode }, { err: boolean }> {
  state = { err: false }
  static getDerivedStateFromError() { return { err: true } }
  componentDidCatch(e: unknown) {
    const msg = String((e as Error)?.message || e)
    try {
      if (/dynamically imported module|Importing a module script failed|Failed to fetch/i.test(msg) && !sessionStorage.getItem('icc-reloaded')) {
        sessionStorage.setItem('icc-reloaded', '1'); location.reload()
      }
    } catch { /* ignore */ }
  }
  render() {
    if (this.state.err) return (
      <div className="grid min-h-[70vh] place-items-center px-6 pt-28 text-center">
        <div>
          <p className="font-display text-3xl font-extrabold">Something went wrong.</p>
          <p className="mt-3 text-ink/70">Please reload the page.</p>
          <button className="mt-6 h-12 rounded-full bg-leaf-700 px-6 font-semibold text-white" onClick={() => location.reload()}>Reload</button>
        </div>
      </div>
    )
    return this.props.children
  }
}

function useSmoothScroll() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // touch / coarse pointer (phones, tablets): native scroll, no Lenis
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches) return
    let started = false, raf = 0, dead = false
    let lenis: LenisLike | null = null
    const evs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
    const cleanupTriggers = () => evs.forEach(e => removeEventListener(e, start))
    function start() {
      if (started || dead) return; started = true
      cleanupTriggers()
      import('lenis').then(({ default: Lenis }) => {
        if (dead) return
        lenis = new Lenis({ duration: 1.05, smoothWheel: true }) as unknown as LenisLike
        window.__lenis = lenis
        lenis.on('scroll', () => { (window as unknown as { ScrollTrigger?: { update: () => void } }).ScrollTrigger?.update() })
        const loop = (t: number) => { lenis?.raf(t); raf = requestAnimationFrame(loop) }
        raf = requestAnimationFrame(loop)
      })
    }
    evs.forEach(e => addEventListener(e, start, { passive: true, once: true }))
    const idle = (window as unknown as { requestIdleCallback?: (f: () => void, o: object) => number }).requestIdleCallback
    const idleId = idle ? idle(start, { timeout: 3500 }) : window.setTimeout(start, 3000)
    return () => { dead = true; cleanupTriggers(); cancelAnimationFrame(raf); lenis?.destroy(); window.__lenis = undefined; if (!idle) clearTimeout(idleId) }
  }, [])
}

/** Looping CSS animations (marquee, rotating badge, floats, hero drift) pause while off screen. */
function PauseOffscreen() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('anim-off', !e.isIntersecting)), { rootMargin: '100px' })
    const seen = new WeakSet<Element>()
    const scan = () => document.querySelectorAll('.icc-marquee, .icc-spin, .icc-float, .hx-drift > picture, .hx-drift > video, .icc-pulse, .icc-route').forEach(el => { if (!seen.has(el)) { seen.add(el); io.observe(el) } })
    const ts = [300, 1500, 4000].map(d => window.setTimeout(scan, d))
    const mo = new MutationObserver(() => { clearTimeout(ts[3]); ts[3] = window.setTimeout(scan, 400) })
    mo.observe(document.getElementById('main') || document.body, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect(); ts.forEach(clearTimeout) }
  }, [pathname])
  return null
}

/** Back to the top on a NEW page only. Query-string updates on the same page (search box, category chips,
 * sort, gallery tabs) keep the visitor where they are: QA BUG-01 / BUG-12, the page jumped to the top. */
function ScrollTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) return
    if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true })
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function Layout() {
  useSmoothScroll()
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:font-semibold">Skip to content</a>
      <ScrollTop />
      <PauseOffscreen />
      <Intro />
      <Header />
      <main id="main">
        <Boundary><Outlet /></Boundary>
      </main>
      <Footer />
      <Floating />
    </>
  )
}
