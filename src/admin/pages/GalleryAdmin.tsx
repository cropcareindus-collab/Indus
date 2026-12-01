import { useEffect, useState } from 'react'
import { listRows, saveRow, setHidden, removeRow, slugify, type Row, type Rec } from '../store'
import { Btn, Field, Input, Area, Select, Toggle, Badge, PageHead, Notice, ImageField, card } from '../ui'

const CATS = ['Field Trials & Crop Health', 'Farmer Interactions', 'Farmer Seminars', 'Distribution Network', 'Corporate Events']

export default function GalleryAdmin() {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [cat, setCat] = useState('')
  const [edit, setEdit] = useState<{ r: Rec; isNew: boolean } | null>(null)
  const load = () => listRows('gallery').then(r => setRows(r.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)))).catch(x => setErr((x as Error).message))
  useEffect(() => { load() }, [])
  const act = async (fn: () => Promise<unknown>, done: string) => { setErr(''); setMsg(''); try { await fn(); await load(); setMsg(done) } catch (x) { setErr((x as Error).message) } }

  if (edit) return <Editor init={edit.r} isNew={edit.isNew} existing={rows ?? []} onCancel={() => setEdit(null)} onSaved={async t => { setEdit(null); setMsg(t); await load() }} />
  const list = (rows ?? []).filter(r => !cat || r.category === cat)
  return (
    <>
      <PageHead title="Gallery" sub={rows ? `${rows.filter(r => !r._hidden).length} photos live` : 'Loading…'}
        actions={<Btn data-testid="new-photo" onClick={() => setEdit({ r: { id: '', title: '', caption: '', description: '', altText: '', category: CATS[0], imageUrl: '', isPublished: true, sortOrder: (rows?.length ?? 0) + 1 }, isNew: true })}>+ Add photo</Btn>} />
      <div className="mb-4 space-y-3">{err && <Notice kind="err">{err}</Notice>}{msg && <Notice>{msg}</Notice>}</div>
      <Select value={cat} onChange={e => setCat(e.target.value)} aria-label="Filter by category" className="mb-5 max-w-sm"><option value="">All categories</option>{CATS.map(c => <option key={c}>{c}</option>)}</Select>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map(r => (
          <li key={r.id} className={`${card} overflow-hidden`} data-testid={`g-${r.id}`}>
            <img src={r.imageUrl} alt={r.altText ?? r.title} loading="lazy" className={`aspect-[4/3] w-full object-cover ${r._hidden ? 'opacity-40 grayscale' : ''}`} />
            <div className="p-4">
              <p className="line-clamp-1 font-display font-extrabold">{r.title}</p>
              <p className="line-clamp-1 text-[13.5px] text-ink/60">{r.category} · #{r.sortOrder ?? '-'}</p>
              <div className="mt-2">{r._hidden ? <Badge tone="gray">Hidden</Badge> : <Badge tone="green">Live</Badge>}</div>
              <div className="mt-3 flex gap-2">
                <Btn variant="ghost" className="flex-1" onClick={() => setEdit({ r: { ...r, isPublished: !r._hidden }, isNew: false })}>Edit</Btn>
                <Btn variant="ghost" className="flex-1" data-testid={`gtoggle-${r.id}`} onClick={() => act(() => setHidden('gallery', r, !r._hidden), r._hidden ? 'Photo is visible again.' : 'Photo hidden from the website.')}>{r._hidden ? 'Show' : 'Hide'}</Btn>
                <Btn variant="danger" onClick={() => { if (confirm('Delete this photo from the website?')) act(() => removeRow('gallery', r), 'Photo deleted.') }}>Delete</Btn>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

function Editor({ init, isNew, existing, onCancel, onSaved }: { init: Rec; isNew: boolean; existing: Row[]; onCancel: () => void; onSaved: (m: string) => void }) {
  const [r, setR] = useState<Rec>(init)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k: string) => (e: { target: { value: string } }) => setR(v => ({ ...v, [k]: e.target.value }))
  const save = async () => {
    setErr('')
    if (!r.imageUrl) return setErr('Please upload a photo.')
    if (String(r.title ?? '').trim().length < 2) return setErr('Title is required.')
    let id = r.id
    if (isNew) { id = `g-${slugify(r.title).slice(0, 50)}`; let n = 2; while (existing.some(x => x.id === id)) id = `${id}-${n++}` }
    const rec = { ...r, id, title: String(r.title).trim(), caption: r.caption || r.description || '', altText: r.altText || r.title, sortOrder: Number(r.sortOrder) || 0 }
    setBusy(true)
    try { await saveRow('gallery', rec, isNew); onSaved('Photo saved.') } catch (x) { setErr((x as Error).message) } finally { setBusy(false) }
  }
  return (
    <>
      <PageHead title={isNew ? 'New photo' : 'Edit photo'} actions={<><Btn variant="ghost" onClick={onCancel}>Cancel</Btn><Btn onClick={save} disabled={busy} data-testid="save">{busy ? 'Saving…' : 'Save'}</Btn></>} />
      {err && <div className="mb-4"><Notice kind="err">{err}</Notice></div>}
      <div className={`${card} grid gap-5 p-5 md:grid-cols-2 md:p-7`}>
        <div className="md:col-span-2"><ImageField label="Photo" value={r.imageUrl} onChange={v => setR(x => ({ ...x, imageUrl: v }))} folder="gallery" /></div>
        <Field label="Title"><Input name="title" value={r.title ?? ''} onChange={set('title')} /></Field>
        <Field label="Category"><Select name="category" value={r.category} onChange={set('category')}>{CATS.map(c => <option key={c}>{c}</option>)}</Select></Field>
        <Field label="Caption" className="md:col-span-2"><Area name="caption" rows={2} value={r.caption ?? ''} onChange={set('caption')} /></Field>
        <Field label="Alt text (for Google and screen readers)" className="md:col-span-2"><Input name="altText" value={r.altText ?? ''} onChange={set('altText')} /></Field>
        <Field label="Order" hint="Lower numbers show first."><Input name="sortOrder" type="number" value={r.sortOrder ?? 0} onChange={set('sortOrder')} /></Field>
        <div className="flex items-end"><Toggle checked={r.isPublished !== false} onChange={v => setR(x => ({ ...x, isPublished: v }))} label="Show on website" /></div>
      </div>
    </>
  )
}
