import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type ElementType } from 'react'
import { cn } from './cn'

const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Text never waits: anything in the first viewport is visible at first paint (decided before paint, no fade);
 *  below the fold it slides/fades in (transform + opacity, 450 ms) as it nears the viewport; a 1.2 s safety timer
 *  reveals anything still hidden. Reduced motion: shown instantly (CSS). */
export function Reveal({ children, className, delay = 0, y = 24, as: As = 'div' }: { children: ReactNode; className?: string; delay?: number; y?: number; as?: ElementType }) {
  const ref = useRef<HTMLElement>(null)
  const [state, setState] = useState<'wait' | 'now' | 'in'>('wait')
  useIsoLayout(() => {
    const el = ref.current; if (!el) return
    if (typeof IntersectionObserver === 'undefined' || el.getBoundingClientRect().top < innerHeight) { setState('now'); return }
    let done = false
    const show = () => { if (done) return; done = true; setState('in'); io.disconnect(); clearTimeout(t) }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) show() }, { rootMargin: '0px 0px 15% 0px', threshold: 0 })
    const t = window.setTimeout(show, 1200)
    io.observe(el)
    return () => { io.disconnect(); clearTimeout(t) }
  }, [])
  return (
    <As ref={ref} className={cn('reveal', state === 'in' && 'is-in', state === 'now' && 'is-now', className)}
      style={{ ['--rv-y' as string]: `${y}px`, transitionDelay: state === 'in' ? `${Math.min(delay / 2, 180)}ms` : undefined }}>
      {children}
    </As>
  )
}
