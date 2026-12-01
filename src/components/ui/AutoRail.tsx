import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowIcon } from './Button'
import { cn } from './cn'

/* One behaviour for every horizontal row on the site (founder rule: rows move on their own, no human needed).
   - native scroller + scroll-snap; scroll-padding = side padding, so card 1 never jumps to the edge
   - advances one card every `interval` ms (smooth), only while the row is on screen and the tab is visible
   - touching, dragging, hovering or wheel-scrolling holds it; it RESUMES `resume` ms after the interaction ends
   - loops back to the first card after the last one
   - reduced motion: no auto-advance, but swipe, arrows and the position indicator still work */

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const pad2 = (n: number) => String(n).padStart(2, '0')

/** Side padding that lines the first card up with the site container, at every width. */
export const RAIL_PAD = 'scroll-px-5 px-5 sm:scroll-px-8 sm:px-8 xl:scroll-px-[max(2rem,calc((100vw-1320px)/2+2rem))] xl:px-[max(2rem,calc((100vw-1320px)/2+2rem))]'

export function useAutoRail<T extends HTMLElement = HTMLDivElement>({ interval = 3000, resume = 2500, auto = true }: { interval?: number; resume?: number; auto?: boolean } = {}) {
  const ref = useRef<T>(null)
  const [idx, setIdx] = useState(0)
  const [count, setCount] = useState(0)
  const [overflow, setOverflow] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [canAuto, setCanAuto] = useState(false)
  const st = useRef({ vis: false, touching: false, hover: false, nextAt: 0, progUntil: 0, drag: null as null | { x: number; l: number; moved: boolean } })

  const positions = useCallback(() => {
    const el = ref.current; if (!el) return [] as number[]
    const kids = Array.from(el.children) as HTMLElement[]
    if (!kids.length) return []
    const base = kids[0].offsetLeft
    const max = el.scrollWidth - el.clientWidth
    return kids.map(k => Math.min(max, Math.max(0, k.offsetLeft - base)))
  }, [])

  const measure = useCallback(() => {
    const el = ref.current; if (!el) return
    const pos = positions()
    setCount(pos.length)
    setOverflow(el.scrollWidth - el.clientWidth > 4)
    const max = el.scrollWidth - el.clientWidth
    if (!pos.length) return
    if (el.scrollLeft >= max - 2 && max > 0) { setIdx(pos.length - 1); return }
    let best = 0
    pos.forEach((p, i) => { if (Math.abs(p - el.scrollLeft) < Math.abs(pos[best] - el.scrollLeft)) best = i })
    setIdx(best)
  }, [positions])

  /** Move by `d` cards (wraps at both ends). */
  const go = useCallback((d: number) => {
    const el = ref.current; if (!el) return
    const pos = positions(); if (!pos.length) return
    const max = el.scrollWidth - el.clientWidth
    if (max <= 4) return
    let cur = 0
    pos.forEach((p, i) => { if (Math.abs(p - el.scrollLeft) < Math.abs(pos[cur] - el.scrollLeft)) cur = i })
    const atEnd = el.scrollLeft >= max - 2
    let next = cur + d
    if (d > 0 && atEnd) next = 0
    else if (next < 0) next = pos.length - 1
    else if (next >= pos.length) next = 0
    // skip cards that resolve to the same clamped position (tail of the row)
    while (d > 0 && next > 0 && next < pos.length - 1 && pos[next] <= el.scrollLeft + 2) next++
    st.current.progUntil = Date.now() + 1500
    el.scrollTo({ left: pos[next], behavior: reduced() ? 'auto' : 'smooth' })
  }, [positions])

  const hold = useCallback(() => { st.current.nextAt = Date.now() + resume }, [resume])

  // index + overflow tracking
  useEffect(() => {
    const el = ref.current; if (!el) return
    measure()
    const onScroll = () => {
      measure()
      // a scroll we did not start (finger momentum, trackpad, keyboard) counts as interaction
      if (Date.now() > st.current.progUntil) hold()
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => measure()) : null
    ro?.observe(el)
    const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(() => measure()) : null
    mo?.observe(el, { childList: true })
    return () => { el.removeEventListener('scroll', onScroll); ro?.disconnect(); mo?.disconnect() }
  }, [measure, hold])

  // interaction: touch / pointer / hover / wheel / keys. Never pauses forever: every end schedules a resume.
  useEffect(() => {
    const el = ref.current; if (!el) return
    const s = st.current
    const down = (e: PointerEvent) => {
      s.touching = true; hold()
      if (e.pointerType === 'mouse' && e.button === 0) { s.drag = { x: e.clientX, l: el.scrollLeft, moved: false } }
    }
    const move = (e: PointerEvent) => {
      const d = s.drag; if (!d) return
      const dx = e.clientX - d.x
      if (Math.abs(dx) > 4) { d.moved = true; el.style.scrollSnapType = 'none' }
      if (d.moved) el.scrollLeft = d.l - dx
    }
    const up = () => {
      s.touching = false; hold()
      if (s.drag) {
        const moved = s.drag.moved
        el.style.scrollSnapType = ''
        setTimeout(() => { s.drag = null }, 0)
        if (moved) { const pos = positions(); let b = 0; pos.forEach((p, i) => { if (Math.abs(p - el.scrollLeft) < Math.abs(pos[b] - el.scrollLeft)) b = i }); s.progUntil = 0; el.scrollTo({ left: pos[b] ?? 0, behavior: reduced() ? 'auto' : 'smooth' }) }
      }
    }
    const tStart = () => { s.touching = true; hold() }
    const tEnd = () => { s.touching = false; hold() }
    const enter = (e: PointerEvent) => { if (e.pointerType === 'mouse') { s.hover = true; hold() } }
    const leave = (e: PointerEvent) => { if (e.pointerType === 'mouse') { s.hover = false; hold() } if (s.drag) up() }
    const click = (e: MouseEvent) => { if (s.drag?.moved) { e.preventDefault(); e.stopPropagation() } }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('touchstart', tStart, { passive: true })
    el.addEventListener('touchend', tEnd, { passive: true })
    el.addEventListener('touchcancel', tEnd, { passive: true })
    el.addEventListener('wheel', hold, { passive: true })
    el.addEventListener('keydown', hold)
    el.addEventListener('click', click, true)
    return () => {
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up); el.removeEventListener('pointerenter', enter); el.removeEventListener('pointerleave', leave)
      el.removeEventListener('touchstart', tStart); el.removeEventListener('touchend', tEnd); el.removeEventListener('touchcancel', tEnd)
      el.removeEventListener('wheel', hold); el.removeEventListener('keydown', hold); el.removeEventListener('click', click, true)
    }
  }, [hold, positions])

  // on screen?
  useEffect(() => {
    const el = ref.current; if (!el) return
    if (typeof IntersectionObserver === 'undefined') { st.current.vis = true; return }
    const io = new IntersectionObserver(([e]) => {
      const was = st.current.vis
      st.current.vis = e.isIntersecting
      if (e.isIntersecting && !was) st.current.nextAt = Date.now() + interval
    }, { threshold: 0.25 })
    io.observe(el); return () => io.disconnect()
  }, [interval])

  // the clock
  useEffect(() => {
    const ok = auto && !reduced()
    setCanAuto(ok)
    if (!ok || userPaused) return
    st.current.nextAt = Date.now() + interval
    const t = setInterval(() => {
      const s = st.current
      if (!s.vis || s.touching || s.hover || document.visibilityState !== 'visible') return
      if (Date.now() < s.nextAt) return
      go(1)
      s.nextAt = Date.now() + interval
    }, 200)
    return () => clearInterval(t)
  }, [auto, userPaused, interval, go])

  const prev = useCallback(() => { hold(); go(-1) }, [go, hold])
  const next = useCallback(() => { hold(); go(1) }, [go, hold])
  return { ref, idx, count, overflow, prev, next, go, canAuto, playing: canAuto && !userPaused, togglePlay: () => setUserPaused(p => !p) }
}

type RailState = ReturnType<typeof useAutoRail>

/** "01 / 12" + progress line + (optional) pause/play + arrows. */
export function RailControls({ rail, label, tone = 'dark', className, showPause = true, hideWhenFits = true }: { rail: RailState; label: string; tone?: 'dark' | 'light'; className?: string; showPause?: boolean; hideWhenFits?: boolean }) {
  const light = tone === 'light'
  const n = Math.max(1, rail.count)
  if (hideWhenFits && !rail.overflow) return null
  return (
    <div className={cn('flex items-center justify-between gap-3', className)} data-rail-controls>
      <div className="flex min-w-0 items-center gap-3">
        <span className={cn('font-display text-sm font-bold tabular-nums', light ? 'text-white' : 'text-ink')} aria-live="polite" data-rail-pos>
          {pad2(rail.idx + 1)} <span className={light ? 'text-white/60' : 'text-ink/60'}>/ {pad2(n)}</span>
        </span>
        <span className={cn('h-[3px] w-20 overflow-hidden rounded-full sm:w-40', light ? 'bg-white/20' : 'bg-black/10')}>
          <span className={cn('block h-full rounded-full transition-[width] duration-500', light ? 'bg-harvest-500' : 'bg-leaf-600')} style={{ width: `${((rail.idx + 1) / n) * 100}%` }} />
        </span>
      </div>
      <div className="flex shrink-0 gap-2">
        {showPause && rail.canAuto && (
          <button type="button" onClick={rail.togglePlay} aria-pressed={!rail.playing} aria-label={rail.playing ? `Pause ${label}` : `Play ${label}`}
            className={cn('grid size-11 place-items-center rounded-full border', light ? 'border-white/25 bg-white/10 text-white' : 'border-black/10 bg-white text-ink')}>
            {rail.playing
              ? <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden><rect x="3" y="2" width="3.5" height="12" rx="1" /><rect x="9.5" y="2" width="3.5" height="12" rx="1" /></svg>
              : <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden><path d="M4 2.5v11a.5.5 0 0 0 .77.42l8.5-5.5a.5.5 0 0 0 0-.84l-8.5-5.5A.5.5 0 0 0 4 2.5z" /></svg>}
          </button>
        )}
        <button type="button" aria-label={`Previous: ${label}`} onClick={rail.prev}
          className={cn('grid size-11 place-items-center rounded-full border', light ? 'border-white/25 bg-white/10 text-white' : 'border-black/10 bg-white text-ink hover:bg-leaf-50')}><ArrowIcon className="size-4 rotate-180" /></button>
        <button type="button" aria-label={`Next: ${label}`} onClick={rail.next}
          className={cn('grid size-11 place-items-center rounded-full', light ? 'bg-white text-ink' : 'bg-ink text-white hover:bg-leaf-800')}><ArrowIcon className="size-4" /></button>
      </div>
    </div>
  )
}

/** Ready-made row: track (children = cards) + controls under it. */
export function AutoRail({ children, label, className, trackClassName, controlsClassName, pad = RAIL_PAD, tone, showPause, auto = true }: {
  children: ReactNode; label: string; className?: string; trackClassName?: string; controlsClassName?: string; pad?: string; tone?: 'dark' | 'light'; showPause?: boolean; auto?: boolean
}) {
  const rail = useAutoRail({ auto })
  return (
    <div className={className} data-auto-rail={label}>
      <div ref={rail.ref} role="region" aria-label={label} tabIndex={0}
        className={cn('no-scrollbar flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto overscroll-x-contain', pad, trackClassName)}>
        {children}
      </div>
      <RailControls rail={rail} label={label} tone={tone} showPause={showPause} className={controlsClassName ?? 'container-site mt-4'} />
    </div>
  )
}
