import { Link } from 'react-router-dom'
import type { ReactNode, MouseEventHandler } from 'react'
import { cn } from './cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'whatsapp' | 'gold' | 'light'
type Size = 'sm' | 'md' | 'lg'

const base = 'group inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap select-none transition-[transform,box-shadow,background-color,color] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] active:scale-[.97] hover:-translate-y-0.5'
const variants: Record<Variant, string> = {
  primary: 'bg-leaf-700 text-white shadow-[0_10px_30px_-10px_rgba(31,109,66,.7)] hover:bg-leaf-800',
  secondary: 'bg-white text-ink border border-black/10 shadow-[0_6px_20px_-12px_rgba(12,26,18,.35)] hover:border-leaf-600/40',
  ghost: 'bg-transparent text-ink hover:bg-black/5',
  whatsapp: 'bg-[#137a3c] text-white shadow-[0_10px_30px_-10px_rgba(19,122,60,.8)] hover:bg-[#0f6a33]',
  gold: 'bg-harvest-500 text-ink shadow-[0_10px_30px_-10px_rgba(242,183,5,.8)] hover:bg-[#e0a800]',
  light: 'bg-white/15 text-white border border-white/40 backdrop-blur-md hover:bg-white/25',
}
const sizes: Record<Size, string> = { sm: 'h-9 px-4 text-sm', md: 'h-11 px-6 text-[15px]', lg: 'h-14 px-7 text-base' }

export type ButtonProps = {
  children: ReactNode; variant?: Variant; size?: Size; className?: string
  to?: string; href?: string; onClick?: MouseEventHandler; type?: 'button' | 'submit'
  icon?: ReactNode; ariaLabel?: string; external?: boolean
}

/** Pill button. `to` = router link, `href` = anchor (external opens new tab), else <button>. */
export function Button({ children, variant = 'primary', size = 'md', className, to, href, onClick, type = 'button', icon, ariaLabel, external }: ButtonProps) {
  const cls = cn(base, variants[variant], sizes[size], className)
  const inner = <>{icon}{children}</>
  if (to) return <Link to={to} className={cls} aria-label={ariaLabel} onClick={onClick}>{inner}</Link>
  if (href) {
    const ext = external ?? /^https?:/.test(href)
    return <a href={href} className={cls} aria-label={ariaLabel} onClick={onClick} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{inner}</a>
  }
  return <button type={type} className={cls} aria-label={ariaLabel} onClick={onClick}>{inner}</button>
}

export const WhatsAppIcon = ({ className = 'size-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8zm8.4-18.2C18.1 1.3 15.1 0 12 0 5.4 0 .1 5.3.1 11.9c0 2.1.6 4.2 1.6 6L0 24l6.3-1.6c1.8 1 3.7 1.5 5.7 1.5 6.6 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.2-3.5-8.4z"/></svg>
)
export const PhoneIcon = ({ className = 'size-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>
)
export const ArrowIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={cn(className, 'transition-transform duration-300 group-hover:translate-x-0.5')} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
)
