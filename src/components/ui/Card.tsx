import type { ReactNode, ElementType } from 'react'
import { cn } from './cn'

/** Rounded (24px) bordered card with a soft layered shadow; `interactive` adds a hover lift. */
export function Card({ children, className, interactive, as: As = 'div' }: { children: ReactNode; className?: string; interactive?: boolean; as?: ElementType }) {
  return (
    <As className={cn(
      'relative overflow-hidden rounded-[24px] border border-black/[.07] bg-white',
      'shadow-[0_1px_2px_rgba(12,26,18,.04),0_8px_24px_-12px_rgba(12,26,18,.14),0_24px_48px_-24px_rgba(12,26,18,.12)]',
      interactive && 'transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1.5 hover:shadow-[0_2px_4px_rgba(12,26,18,.05),0_18px_40px_-14px_rgba(12,26,18,.22),0_40px_70px_-30px_rgba(31,109,66,.25)]',
      className)}>
      {children}
    </As>
  )
}
