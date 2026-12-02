import { useRef, type CSSProperties, type ReactNode } from 'react'
import type { Product } from '../../lib/data'
import { useCutoutsState } from '../home/hooks'
import { productPic } from './catalog'

export { useCutoutsState }

/**
 * ONE art direction for every pack card: a real e-commerce studio "infinity cove" (warm white sweep),
 * a soft elliptical contact shadow + a tight ambient-occlusion line at the base, a faint floor reflection.
 * Same baseline and visual height for every pack. Rejected cut-outs show the packshot smaller, never upscaled.
 */
export function StudioPack({ p, cut, ready = true, eager = false, className = '', style, children }: {
  p: Product; cut?: string; ready?: boolean; eager?: boolean; className?: string; style?: CSSProperties; children?: ReactNode
}) {
  const alt = `${p.name}${p.formulation ? ` ${p.formulation}` : ''} Indus Crop Care pack`
  const opt = productPic(p, '300px')
  return (
    <div className={`sp ${className}`} style={style}>
      {children}
      <span aria-hidden className="sp-shadow" />
      {ready && cut && <span aria-hidden className="sp-ao" />}
      {ready && (
        <div className="sp-box">
          {cut
            ? <img src={cut} alt={alt} className="sp-pack" loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} />
            : <img src={opt.src} alt={alt} className="sp-frame" loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false}
                onError={e => { const t = e.currentTarget; if (opt.fallback && !t.src.endsWith(opt.fallback)) t.src = opt.fallback }} />}
          {cut && <div aria-hidden className="sp-refl"><img src={cut} alt="" className="sp-pack" loading="lazy" decoding="async" /></div>}
        </div>
      )}
    </div>
  )
}

/** Real stage photo (desktop 16:9 / mobile 9:16) as a cover box, so the pack anchor stays on the bare soil patch. */
export function StageScene({ pack, mobilePack = false, children }: { pack?: ReactNode; mobilePack?: boolean; children?: ReactNode }) {
  return (
    <div className="stg-wrap" aria-hidden={pack ? undefined : true}>
      <div className="stg stg-d hidden md:block">
        <picture><source media="(max-width: 767px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" /><img src="/media/v2/stage-desktop.webp" srcSet="/media/v2/stage-desktop-sm.webp 836w, /media/v2/stage-desktop.webp 1920w" sizes="100vw" alt="" fetchPriority="high" decoding="async" /></picture>
        {pack && <div className="stg-anchor">{pack}</div>}
      </div>
      <div className="stg stg-m md:hidden">
        <picture><source media="(min-width: 768px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" /><img src="/media/v2/stage-mobile.webp" srcSet="/media/v2/stage-mobile-sm.webp 470w, /media/v2/stage-mobile-860.webp 860w, /media/v2/stage-mobile.webp 1080w" sizes="100vw" alt="" fetchPriority="high" decoding="async" /></picture>
        {pack && mobilePack && <div className="stg-anchor">{pack}</div>}
      </div>
      {children}
    </div>
  )
}

/**
 * A cut-out standing ON the stage soil: contact shadow cast toward the front-left, tight base occlusion,
 * slight warm grade and a faint rim light on the right edge (both masked to the pack). Optional drag-to-turn (±8°).
 */
export function StagePack({ src, alt, drag = false, eager = true }: { src: string; alt: string; drag?: boolean; eager?: boolean }) {
  // drag-to-turn without a motion library (keeps product pages light): follow the finger, spring back with a CSS overshoot curve
  const tilt = useRef<HTMLSpanElement>(null)
  const d = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null)
  const mask: CSSProperties = { WebkitMaskImage: `url(${src})`, maskImage: `url(${src})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }
  const turn = (deg: number, spring: boolean) => {
    const el = tilt.current; if (!el) return
    el.style.transition = spring ? 'transform .55s cubic-bezier(.34,1.56,.64,1)' : 'transform .12s ease-out'
    el.style.transform = `perspective(900px) rotateY(${deg}deg)`
  }
  const release = () => { d.current = null; turn(0, true) }
  const handlers = drag ? {
    onPointerDown: (e: React.PointerEvent) => { d.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false } },
    onPointerMove: (e: React.PointerEvent) => {
      const s = d.current; if (!s) return
      const dx = e.clientX - s.x, dy = e.clientY - s.y
      if (!s.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) { s.moved = true; try { (e.currentTarget as HTMLElement).setPointerCapture(s.id) } catch { /* ignore */ } }
      if (s.moved) turn(Math.max(-8, Math.min(8, dx / 12)), false)
    },
    onPointerUp: release,
    onPointerCancel: release,
  } : {}
  return (
    <span className={`relative inline-flex h-full items-end ${drag ? 'cursor-grab touch-pan-y select-none active:cursor-grabbing' : ''}`} {...handlers}>
      {/* cast shadow toward the front-left (sun is back-right) */}
      <span aria-hidden className="absolute -bottom-[6%] -left-[52%] h-[16%] w-[130%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(20,10,2,.85),rgba(20,10,2,.45)_50%,transparent)] blur-[5px]" style={{ transform: 'skewX(34deg)' }} />
      <span aria-hidden className="absolute -bottom-[2%] -left-[3%] h-[5%] w-[106%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(12,6,2,.95),rgba(12,6,2,.5)_60%,transparent)] blur-[2px]" />
      <span ref={tilt} style={{ transform: 'perspective(900px) rotateY(0deg)' }} className="relative block h-full">
        <img src={src} alt={alt} draggable={false} loading={eager ? 'eager' : 'lazy'} decoding="async" className="block h-full w-auto max-w-none object-contain"
          style={{ filter: 'saturate(1.02) contrast(1.03) brightness(.9)' }} />
        <span aria-hidden className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ ...mask, background: 'linear-gradient(180deg, rgba(255,170,80,.55), rgba(255,130,50,.3))' }} />
        <span aria-hidden className="pointer-events-none absolute inset-0 mix-blend-screen" style={{ ...mask, background: 'linear-gradient(270deg, rgba(255,214,150,.55) 0%, rgba(255,214,150,.12) 9%, transparent 18%)' }} />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[10%]" style={{ ...mask, WebkitMaskSize: '100% 1000%', maskSize: '100% 1000%', WebkitMaskPosition: 'bottom', maskPosition: 'bottom', background: 'linear-gradient(0deg, rgba(40,24,10,.45), transparent)' }} />
      </span>
    </span>
  )
}
