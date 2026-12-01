import { useEffect, useRef, useState, type ReactNode, type ElementType } from 'react'
import { cn } from './cn'

/** Fades/slides children in once when scrolled into view. Reduced motion: shown instantly (CSS). */
export function Reveal({ children, className, delay = 0, y = 28, as: As = 'div' }: { children: ReactNode; className?: string; delay?: number; y?: number; as?: ElementType }) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    if (typeof IntersectionObserver === 'undefined') { setShown(true); return }
    let done = false
    const show = () => { if (done) return; done = true; setShown(true); io.disconnect(); removeEventListener('scroll', check); clearTimeout(t) }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) show() }, { rootMargin: '0px 0px 10% 0px', threshold: 0 })
    // fallback: anything at or above the viewport bottom is shown, even if the observer missed a fast scroll
    const check = () => { const r = el.getBoundingClientRect(); if (r.top < innerHeight * 1.1 || innerHeight + scrollY >= document.documentElement.scrollHeight - 4) show() }
    const t = window.setTimeout(() => { addEventListener('scroll', check, { passive: true }); check() }, 1500)
    io.observe(el)
    return () => { io.disconnect(); removeEventListener('scroll', check); clearTimeout(t) }
  }, [])
  return (
    <As ref={ref} className={cn('reveal', shown && 'is-in', className)} style={{ ['--rv-y' as string]: `${y}px`, transitionDelay: `${delay}ms` }}>
      {children}
    </As>
  )
}
