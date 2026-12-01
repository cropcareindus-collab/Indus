import { useEffect, useState } from 'react'
import { getGeneral, saveGeneral, type Rec } from '../store'
import { Btn, Field, Input, Area, PageHead, Notice, card } from '../ui'
import { PublishButton } from '../AdminApp'

const FIELDS: [string, string, 'in' | 'area'][] = [
  ['phoneSecondary', 'Customer care phone (shown in footer and contact page)', 'in'],
  ['telephone', 'Telephone', 'in'],
  ['whatsappNumber', 'WhatsApp number (with 91)', 'in'],
  ['email', 'Email', 'in'],
  ['corporateOfficeAddress', 'Corporate / head office address', 'area'],
  ['registeredOfficeAddress', 'Registered office address', 'area'],
  ['tagline', 'Tagline (English)', 'in'],
  ['teluguTagline', 'Telugu motto', 'in'],
]
const HERO: [string, string][] = [['titleLine1', 'Hero title line 1'], ['titleLine2', 'Hero title line 2'], ['subtitle', 'Hero sub text']]

export default function Settings() {
  const [g, setG] = useState<Rec | null>(null)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { getGeneral().then(setG).catch(x => setErr((x as Error).message)) }, [])
  if (!g) return <>{err ? <Notice kind="err">{err}</Notice> : <p className="text-ink/60">Loading…</p>}</>
  const save = async () => {
    setErr(''); setMsg('')
    const wa = String(g.whatsappNumber ?? '').replace(/\D/g, '')
    if (wa && wa.length !== 10 && wa.length !== 12) return setErr('WhatsApp number should be 10 digits, or 12 digits starting with 91.')
    setBusy(true)
    try { await saveGeneral(g); setMsg('Settings saved. The website shows them within a few minutes.') } catch (x) { setErr((x as Error).message) } finally { setBusy(false) }
  }
  return (
    <>
      <PageHead title="Site settings" sub="Phones, WhatsApp, email, addresses and taglines used across the website." actions={<Btn onClick={save} disabled={busy} data-testid="save-settings">{busy ? 'Saving…' : 'Save settings'}</Btn>} />
      <div className="mb-4 space-y-3">{err && <Notice kind="err">{err}</Notice>}{msg && <Notice>{msg}</Notice>}</div>
      <div className={`${card} grid gap-5 p-5 md:grid-cols-2 md:p-7`}>
        {FIELDS.map(([k, l, t]) => (
          <Field key={k} label={l} className={t === 'area' ? 'md:col-span-2' : ''}>
            {t === 'area'
              ? <Area name={k} rows={2} value={g[k] ?? ''} onChange={e => setG({ ...g, [k]: e.target.value })} />
              : <Input name={k} value={g[k] ?? ''} lang={k === 'teluguTagline' ? 'te' : undefined} onChange={e => setG({ ...g, [k]: e.target.value })} />}
          </Field>
        ))}
        <h2 className="pt-2 font-display text-lg font-extrabold md:col-span-2">Home hero text</h2>
        {HERO.map(([k, l]) => (
          <Field key={k} label={l}><Input name={`hero.${k}`} value={g.hero?.[k] ?? ''} onChange={e => setG({ ...g, hero: { ...(g.hero ?? {}), [k]: e.target.value } })} /></Field>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-start justify-between gap-4"><PublishButton /><Btn onClick={save} disabled={busy}>Save settings</Btn></div>
    </>
  )
}
