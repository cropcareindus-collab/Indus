import { useEffect, useRef, useState, type ReactNode, type ElementType } from 'react'
import { cn } from './cn'

/** Fades/slides children in once when scrolled into view. Reduced motion: shown instantly (CSS). */
export function Reveal({ children, className, delay = 0, y = 28, as: As = 'div' }: { children: ReactNode; className?: string; delay?: number; y?: number; as?: ElementType }) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    if (typeof IntersectionObserver === 'undefined') { setShown(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect() } }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 })
    io.observe(el); return () => io.disconnect()
  }, [])
  return (
    <As ref={ref} className={cn('reveal', shown && 'is-in', className)} style={{ ['--rv-y' as string]: `${y}px`, transitionDelay: `${delay}ms` }}>
      {children}
    </As>
  )
}
