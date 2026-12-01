import { useState, type CSSProperties } from 'react'
import { cn } from './cn'

/** Rounded lazy image inside an aspect box (no layout shift). `ratio` like "4/3"; `fallback` used on error. */
export function Img({ src, alt, ratio, className, imgClassName, fit = 'cover', position, priority, sizes, srcSet, fallback, rounded = true, style }: {
  src: string; alt: string; ratio?: string; className?: string; imgClassName?: string; fit?: 'cover' | 'contain'
  position?: string; priority?: boolean; sizes?: string; srcSet?: string; fallback?: string; rounded?: boolean; style?: CSSProperties
}) {
  const [cur, setCur] = useState(src)
  const [loaded, setLoaded] = useState(false)
  const [prev, setPrev] = useState(src)
  if (src !== prev) { setPrev(src); setCur(src); setLoaded(false) }
  return (
    <div className={cn('relative overflow-hidden bg-leaf-50', rounded && 'rounded-[20px]', className)} style={{ aspectRatio: ratio, ...style }}>
      <img
        src={cur} alt={alt} sizes={sizes} srcSet={cur === src ? srcSet : undefined}
        loading={priority ? 'eager' : 'lazy'} decoding="async" {...(priority ? { fetchPriority: 'high' as const } : {})}
        ref={el => { if (el && el.complete && el.naturalWidth && !loaded) setLoaded(true) }}
        onLoad={() => setLoaded(true)}
        onError={() => { if (fallback && cur !== fallback) setCur(fallback); else setLoaded(true) }}
        className={cn('absolute inset-0 size-full transition-[opacity,transform] duration-300', fit === 'cover' ? 'object-cover' : 'object-contain', loaded ? 'opacity-100' : 'opacity-0', imgClassName)}
        style={{ objectPosition: position }}
      />
    </div>
  )
}
