import { useSeo } from '../lib/seo'
import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from 'react'
import Hero from '../components/home/Hero'

// Only the hero ships with the first paint; every section below is its own chunk, mounted ~1 viewport before it scrolls in.
const A = () => import('../components/home/SectionsA')
const C = () => import('../components/home/SectionsC')
const V = () => import('../components/home/v2/Sections')
const pick = <M,>(f: () => Promise<M>, k: keyof M) => lazy(() => f().then(m => ({ default: m[k] as unknown as ComponentType })))
const GroupMarquee = pick(A, 'GroupMarquee')
const DropletRail = pick(C, 'DropletRail')
const ScrollStory = pick(() => import('../components/home/v2/ScrollStory'), 'ScrollStory')
const CropSelector = pick(() => import('../components/home/v2/CropSelector'), 'CropSelector')
const SeedsV2 = pick(V, 'SeedsV2')
const NumbersV2 = pick(V, 'NumbersV2')
const FieldProof = pick(() => import('../components/home/SectionsB'), 'FieldProof')
const Distribution = pick(V, 'Distribution')
const Leadership = pick(C, 'Leadership')
const Events = pick(C, 'Events')
const FinalCTA = pick(C, 'FinalCTA')

// First interaction (scroll / touch / key): every section chunk starts loading and the sections mount one after another,
// so a fast scroller never meets an empty placeholder. Without interaction (first paint, Lighthouse) nothing extra runs.
let armed = false
const armListeners = new Set<() => void>()
function arm() {
  if (armed) return; armed = true
  ;['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => removeEventListener(e, arm))
  armListeners.forEach(f => f())
}

/** Reserves the section's rough height (no layout shift) and mounts it once it is within ~1.5 viewports,
 *  or shortly after the visitor's first interaction (staggered by `k`). */
function Near({ c: C, h, k }: { c: ComponentType; h: string; k: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el || on) return
    if (typeof IntersectionObserver === 'undefined' || location.hash) { setOn(true); return }
    let t = 0
    // before any interaction, nearby sections mount in idle time so they never compete with the hero's first render
    const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o: object) => number }).requestIdleCallback
    const soon = () => { if (armed || !ric) setOn(true); else ric(() => setOn(true), { timeout: 1500 }) }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) soon() }, { rootMargin: '100% 0px 100% 0px' })
    io.observe(el)
    const onArm = () => { t = window.setTimeout(() => setOn(true), 40 * k) }
    if (armed) onArm(); else armListeners.add(onArm)
    return () => { io.disconnect(); armListeners.delete(onArm); clearTimeout(t) }
  }, [on, k])
  if (!on) return <div ref={ref} aria-hidden style={{ minHeight: h }} />
  return <Suspense fallback={<div aria-hidden style={{ minHeight: h }} />}><C /></Suspense>
}

export default function Home() {
  useEffect(() => {
    if (armed) return
    ;['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, arm, { passive: true }))
    // no interaction yet: the rest of the page still builds itself quietly once the first screen has settled
    const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o: object) => number }).requestIdleCallback
    const t = window.setTimeout(() => (ric ? ric(arm, { timeout: 2000 }) : arm()), 3500)
    return () => clearTimeout(t)
  }, [])
  // copy for "/" comes from seo-meta.mjs PAGES (same as the prerendered HTML)
  useSeo({ title: '', description: '', path: '/' })
  return (
    <>
      <Hero />
      <Near c={GroupMarquee} h="96px" k={1} />
      <Near c={DropletRail} h="min(110svh, 900px)" k={2} />
      <Near c={ScrollStory} h="max(100svh, 760px)" k={3} />
      <Near c={CropSelector} h="min(120svh, 1000px)" k={4} />
      <Near c={SeedsV2} h="min(110svh, 900px)" k={5} />
      <Near c={NumbersV2} h="560px" k={6} />
      <Near c={FieldProof} h="min(120svh, 1000px)" k={7} />
      <Near c={Distribution} h="min(120svh, 1000px)" k={8} />
      <Near c={Leadership} h="min(120svh, 1000px)" k={9} />
      <Near c={Events} h="min(100svh, 800px)" k={10} />
      <Near c={FinalCTA} h="520px" k={11} />
    </>
  )
}
