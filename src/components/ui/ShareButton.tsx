import { useEffect, useRef, useState } from 'react'
import { pageUrl, waShare } from '../../lib/seo-meta.mjs'

type Props = { title: string; text: string; path: string; className?: string }

/** Share: native share sheet (Web Share API) on phones; otherwise WhatsApp share + copy link with a toast. */
export default function ShareButton({ title, text, path, className = '' }: Props) {
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState('')
  const box = useRef<HTMLDivElement>(null)
  const url = pageUrl(path)

  useEffect(() => {
    if (!open) return
    const off = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', off)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc) }
  }, [open])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2200); return () => clearTimeout(t) }, [toast])

  const share = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try { await navigator.share({ title, text, url }); return } catch (e) { if ((e as Error)?.name === 'AbortError') return }
    }
    setOpen(o => !o)
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setToast('Link copied') }
    catch {
      const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select()
      try { document.execCommand('copy'); setToast('Link copied') } catch { setToast(url) }
      t.remove()
    }
    setOpen(false)
  }

  return (
    <div ref={box} className={`relative ${className}`}>
      <button type="button" onClick={share} aria-haspopup="menu" aria-expanded={open}
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white/12 px-5 text-[15px] font-semibold text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20">
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" /></svg>
        Share
      </button>
      {open && (
        <div role="menu" className="absolute left-0 top-[calc(100%+8px)] z-30 w-[220px] overflow-hidden rounded-[20px] border border-black/5 bg-white p-1.5 text-ink shadow-[0_18px_50px_-12px_rgba(0,0,0,.35)]">
          <a role="menuitem" href={waShare(text, path)} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}
            className="flex min-h-11 items-center gap-2.5 rounded-[14px] px-3 text-[14.5px] font-semibold hover:bg-leaf-50">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#137a3c]" fill="currentColor" aria-hidden><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91A9.86 9.86 0 0 0 12.04 2Z" /></svg>
            Share on WhatsApp
          </a>
          <button role="menuitem" type="button" onClick={copy} className="flex min-h-11 w-full items-center gap-2.5 rounded-[14px] px-3 text-left text-[14.5px] font-semibold hover:bg-leaf-50">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>
            Copy link
          </button>
        </div>
      )}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4">
        {toast && <span className="rounded-full bg-ink px-5 py-3 text-[14.5px] font-semibold text-white shadow-lg">{toast}</span>}
      </div>
    </div>
  )
}
