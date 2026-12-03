import { useState, type KeyboardEvent } from 'react'
import { Btn, Select, Input } from './ui'
import { newCatProblem, cleanCat, type CatOption } from './categories'

type Props = {
  label: string
  name: string
  value: string
  options: CatOption[]
  onChange: (v: string) => void
  /** Saves a new category; throws on failure. */
  onCreate: (name: string) => Promise<void>
  /** When given, admin-made categories get a trash button. Returns a blocking message, or null when deleted. */
  onDelete?: (name: string) => Promise<string | null>
  hint?: string
  noun?: string
}

export default function CategoryPicker({ label, name, value, options, onChange, onCreate, onDelete, hint, noun = 'category' }: Props) {
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState<string | null>(null)
  const [delMsg, setDelMsg] = useState<{ kind: 'ok' | 'err'; t: string } | null>(null)
  const id = `cat-${name}`

  const add = async () => {
    const problem = newCatProblem(draft, options)
    if (problem) return setErr(problem)
    const v = cleanCat(draft)
    setBusy(true); setErr('')
    try { await onCreate(v); onChange(v); setAdding(false); setDraft('') }
    catch (x) { setErr((x as Error).message || 'Could not save the category. Try again.') }
    finally { setBusy(false) }
  }
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); add() }
    if (e.key === 'Escape') { e.preventDefault(); setAdding(false); setErr(''); setDraft('') }
  }
  const del = async (n: string) => {
    if (!onDelete) return
    setBusy(true); setDelMsg(null)
    try {
      const blocked = await onDelete(n)
      setDelMsg(blocked ? { kind: 'err', t: blocked } : { kind: 'ok', t: `"${n}" deleted.` })
    } catch (x) { setDelMsg({ kind: 'err', t: (x as Error).message }) }
    finally { setBusy(false); setConfirm(null) }
  }
  const customs = options.filter(o => o.custom)

  return (
    <div data-testid={`${id}-picker`}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-ink/75">{label}</label>
      <div className="flex gap-2">
        <Select id={id} name={name} value={value} onChange={e => onChange(e.target.value)} className="min-w-0 flex-1">
          {!value && <option value="">Choose a {noun}</option>}
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
        {!adding && <Btn variant="ghost" className="shrink-0 !px-4" data-testid={`${id}-new`} onClick={() => { setAdding(true); setErr(''); setDelMsg(null) }}>+ New {noun}</Btn>}
      </div>
      {hint && <span className="mt-1 block text-[12.5px] text-ink/55">{hint}</span>}

      {adding && (
        <div className="mt-3 rounded-[20px] border border-ink/10 bg-paper p-3">
          <label htmlFor={`${id}-input`} className="mb-1.5 block text-[13px] font-semibold text-ink/75">New {noun} name</label>
          <div className="flex flex-wrap gap-2">
            <Input id={`${id}-input`} autoFocus value={draft} maxLength={80} onChange={e => { setDraft(e.target.value); setErr('') }} onKeyDown={key}
              className="min-w-0 flex-1 basis-48" aria-invalid={!!err} aria-describedby={err ? `${id}-err` : undefined} data-testid={`${id}-input`} />
            <Btn onClick={add} disabled={busy} data-testid={`${id}-add`}>{busy ? 'Saving…' : 'Add'}</Btn>
            <Btn variant="ghost" onClick={() => { setAdding(false); setErr(''); setDraft('') }}>Cancel</Btn>
          </div>
          {err && <p id={`${id}-err`} role="alert" className="mt-2 text-[13px] font-medium text-red-700" data-testid={`${id}-err`}>{err}</p>}
        </div>
      )}

      {onDelete && customs.length > 0 && (
        <div className="mt-3">
          <p className="text-[12.5px] font-semibold text-ink/55">Your {noun === 'category' ? 'categories' : noun + 's'}</p>
          <ul className="mt-1.5 flex flex-wrap gap-2" data-testid={`${id}-customs`}>
            {customs.map(o => (
              <li key={o.value} className="inline-flex items-center gap-1 rounded-full bg-white py-1 pl-3 pr-1 text-[13.5px] font-semibold text-ink/80 ring-1 ring-ink/12">
                {o.label}
                <button type="button" aria-label={`Delete category ${o.label}`} title="Delete category" data-testid={`${id}-trash`} disabled={busy}
                  onClick={() => { setConfirm(o.value); setDelMsg(null) }}
                  className="grid size-8 place-items-center rounded-full text-ink/55 transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:opacity-50">
                  <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M4 6h12M8 6V4.5h4V6m-6.5 0 .7 9.5a1 1 0 0 0 1 .9h5.6a1 1 0 0 0 1-.9L14.5 6M8.5 9v4.5m3-4.5v4.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </li>
            ))}
          </ul>
          {confirm && (
            <div role="alertdialog" aria-label="Confirm delete" className="mt-3 rounded-[20px] border border-red-200 bg-red-50/60 p-3" data-testid={`${id}-confirm`}>
              <p className="text-[14px] font-medium text-ink/85">Delete the category <b>{confirm}</b>? Items are never changed by this.</p>
              <div className="mt-2 flex gap-2">
                <Btn variant="danger" disabled={busy} onClick={() => del(confirm)} data-testid={`${id}-confirm-delete`}>{busy ? 'Checking…' : 'Delete'}</Btn>
                <Btn variant="ghost" onClick={() => setConfirm(null)}>Keep it</Btn>
              </div>
            </div>
          )}
        </div>
      )}
      {delMsg && <p role={delMsg.kind === 'err' ? 'alert' : 'status'} className={`mt-2 text-[13px] font-medium ${delMsg.kind === 'err' ? 'text-red-700' : 'text-leaf-800'}`} data-testid={`${id}-delmsg`}>{delMsg.t}</p>}
    </div>
  )
}
