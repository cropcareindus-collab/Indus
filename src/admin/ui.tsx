import { useState, type ReactNode, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes } from 'react'
import { uploadImage } from './store'

export const card = 'rounded-[24px] border border-ink/10 bg-white shadow-[0_1px_2px_rgba(6,40,26,.06),0_12px_32px_-18px_rgba(6,40,26,.25)]'
export const inputCls = 'h-12 w-full rounded-full border border-ink/15 bg-white px-4 text-[15px] text-ink outline-none transition focus:border-leaf-700 focus:ring-2 focus:ring-leaf-500/30'

export function Btn({ variant = 'primary', className = '', ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' | 'gold' }) {
  const v = variant === 'primary' ? 'bg-leaf-700 text-white hover:bg-leaf-800'
    : variant === 'gold' ? 'bg-harvest-500 text-leaf-950 hover:brightness-95'
    : variant === 'danger' ? 'bg-white text-red-700 ring-1 ring-red-300 hover:bg-red-50'
    : 'bg-white text-leaf-800 ring-1 ring-ink/15 hover:ring-leaf-700/50'
  return <button type="button" {...p} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[14.5px] font-semibold transition disabled:opacity-50 ${v} ${className}`} />
}

export function Field({ label, children, hint, className = '' }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[13px] font-semibold text-ink/75">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[12.5px] text-ink/55">{hint}</span>}
    </label>
  )
}
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={`${inputCls} ${p.className ?? ''}`} />
export const Area = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea rows={4} {...p} className={`w-full rounded-[18px] border border-ink/15 bg-white px-4 py-3 text-[15px] outline-none focus:border-leaf-700 focus:ring-2 focus:ring-leaf-500/30 ${p.className ?? ''}`} />
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={`${inputCls} ${p.className ?? ''}`} />

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-3 text-[14.5px] font-medium text-ink/80">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span className="relative h-7 w-12 rounded-full bg-ink/15 transition peer-checked:bg-leaf-700 peer-focus-visible:ring-2 peer-focus-visible:ring-leaf-500 after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
      {label}
    </label>
  )
}

export function Badge({ tone, children }: { tone: 'green' | 'gray' | 'gold' | 'red'; children: ReactNode }) {
  const t = { green: 'bg-leaf-100 text-leaf-800', gray: 'bg-ink/8 text-ink/65', gold: 'bg-harvest-100 text-[#6b5200]', red: 'bg-red-50 text-red-700' }[tone]
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-bold ${t}`}>{children}</span>
}

export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-[28px] font-extrabold tracking-[-0.03em] text-ink md:text-[34px]">{title}</h1>
        {sub && <p className="mt-1 text-[15px] text-ink/60">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Notice({ kind = 'ok', children }: { kind?: 'ok' | 'err'; children: ReactNode }) {
  return <p role={kind === 'err' ? 'alert' : 'status'} className={`rounded-[16px] px-4 py-3 text-[14.5px] font-medium ${kind === 'err' ? 'bg-red-50 text-red-800' : 'bg-leaf-50 text-leaf-800'}`}>{children}</p>
}

export function ImageField({ label, value, onChange, folder }: { label: string; value?: string; onChange: (v: string) => void; folder: string }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  return (
    <div>
      <span className="mb-1.5 block text-[13px] font-semibold text-ink/75">{label}</span>
      <div className="flex items-start gap-4">
        <div className="grid size-28 shrink-0 place-items-center overflow-hidden rounded-[20px] border border-ink/10 bg-paper">
          {value ? <img src={value} alt="Preview" data-testid="img-preview" className="size-full object-contain" /> : <span className="text-xs text-ink/45">No image</span>}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <label className={`inline-flex min-h-11 cursor-pointer items-center rounded-full bg-white px-5 text-[14.5px] font-semibold text-leaf-800 ring-1 ring-ink/15 hover:ring-leaf-700/50 ${busy ? 'opacity-50' : ''}`}>
            {busy ? 'Uploading…' : 'Upload image'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} data-testid={`upload-${folder}`}
              onChange={async e => {
                const f = e.target.files?.[0]; if (!f) return
                setBusy(true); setErr('')
                try { onChange(await uploadImage(f, folder)) } catch (x) { setErr((x as Error).message) } finally { setBusy(false); e.target.value = '' }
              }} />
          </label>
          <Input value={value ?? ''} onChange={e => onChange(e.target.value)} placeholder="or paste an image URL" aria-label={`${label} URL`} />
          {err && <p role="alert" className="text-[13px] text-red-700">{err}</p>}
        </div>
      </div>
    </div>
  )
}
