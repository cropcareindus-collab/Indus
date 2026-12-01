import type { ReactNode } from 'react'
import { cn } from './cn'

/** Eyebrow (+ optional Telugu word) + 2-6 word title (+ optional accent word) + short lead. */
export function SectionHeading({ eyebrow, telugu, title, accent, lead, align = 'left', tone = 'dark', className, as: H = 'h2' }: {
  eyebrow?: string; telugu?: string; title: ReactNode; accent?: string; lead?: ReactNode
  align?: 'left' | 'center'; tone?: 'dark' | 'light'; className?: string; as?: 'h1' | 'h2' | 'h3'
}) {
  const light = tone === 'light'
  return (
    <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      {(eyebrow || telugu) && (
        <p className={cn('mb-4 inline-flex flex-wrap items-center gap-2 text-[13px] font-semibold uppercase tracking-[.18em]', light ? 'text-leaf-100' : 'text-leaf-700', align === 'center' && 'justify-center')}>
          <span aria-hidden className={cn('inline-block size-2 rounded-full', light ? 'bg-harvest-500' : 'bg-leaf-500')} />
          {eyebrow}
          {telugu && <span lang="te" className={cn('font-telugu normal-case tracking-normal font-medium', light ? 'text-white/80' : 'text-soil-600')}>{telugu}</span>}
        </p>
      )}
      <H className={cn('font-display text-[clamp(2rem,5vw,3.75rem)] font-extrabold leading-[1.04] tracking-[-0.035em] text-balance', light ? 'text-white' : 'text-ink')}>
        {title}{accent && <> <span className={light ? 'text-harvest-500' : 'text-leaf-600'}>{accent}</span></>}
      </H>
      {lead && <p className={cn('mt-5 text-[17px] leading-relaxed text-pretty', light ? 'text-white/85' : 'text-ink/70')}>{lead}</p>}
    </div>
  )
}
