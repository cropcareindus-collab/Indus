import { useEffect, useMemo, useState } from 'react'
import { listRows, saveRow, setHidden, removeRow, slugify, getCustomCats, addCustomCat, type Kind, type Row, type Rec } from '../store'
import { buildCats, optionsFor, catKey, PRODUCT_BUILTIN } from '../categories'
import CategoryPicker from '../CategoryPicker'
import { groupOf } from '../../lib/data'
import { GROUP_ORDER } from '../../components/catalog/catalog'
import { Btn, Field, Input, Area, Select, Toggle, Badge, PageHead, Notice, ImageField, card } from '../ui'
import { PublishButton } from '../AdminApp'

const linesToSpecs = (s: string) => s.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const i = l.indexOf(':'); return i > 0 ? { label: l.slice(0, i).trim(), value: l.slice(i + 1).trim() } : { label: l, value: '' } })
/** Which website group a product category lands in (lib/data groupOf); a new admin-made name becomes its own filter. */
const groupHint = (c: string) => {
  const g = groupOf(c)
  return c.trim() && !(GROUP_ORDER as readonly string[]).includes(g) ? `Group on the website: ${g} (its own filter on the Products page after the next site update).` : `Group on the website: ${g}`
}
const specsToLines = (a: unknown) => Array.isArray(a) ? a.map((s: any) => `${s.label}: ${s.value}`).join('\n') : ''

export default function Catalog({ kind }: { kind: Kind }) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [q, setQ] = useState('')
  const [group, setGroup] = useState('')
  const [edit, setEdit] = useState<{ r: Rec; isNew: boolean } | null>(null)
  const label = kind === 'product' ? 'Products' : 'Seeds'
  const groupFn = (r: Rec) => kind === 'product' ? groupOf(String(r.category ?? '')) : String(r.category ?? '')

  const load = () => listRows(kind).then(setRows).catch(x => setErr((x as Error).message))
  useEffect(() => { setRows(null); setEdit(null); load() }, [kind])

  // seeds: crop names de-duplicated case/space-insensitively (products: website groups, already unique)
  const groups = useMemo(() => kind === 'product' ? [...new Set((rows ?? []).map(groupFn))].sort() : buildCats([], [], (rows ?? []).map(groupFn)).map(o => o.value), [rows])
  const list = useMemo(() => {
    const n = q.trim().toLowerCase()
    return (rows ?? []).filter(r => (!group || (kind === 'product' ? groupFn(r) === group : catKey(groupFn(r)) === catKey(group))) && (!n || [r.name, r.code, r.formulation, r.category, r.slug].some(v => String(v ?? '').toLowerCase().includes(n))))
      .sort((a, b) => (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999))
  }, [rows, q, group])

  const act = async (fn: () => Promise<unknown>, done: string) => {
    setErr(''); setMsg('')
    try { await fn(); await load(); setMsg(done) } catch (x) { setErr((x as Error).message) }
  }

  const blank = (): Rec => kind === 'product'
    ? { id: '', name: '', code: '', slug: '', category: 'Insecticides', formulation: '', shortDescription: '', description: '', features: [], specifications: [], imageUrl: '', sheetImageUrl: '', isFeatured: false, isPublished: true, sortOrder: (rows?.length ?? 0) + 1 }
    : { id: '', name: 'F1 Hybrid ', code: 'IAS ', slug: '', category: '', categoryTelugu: '', shortDescription: '', description: '', teluguDescription: '', features: [], specifications: [], imageUrl: '', isFeatured: false, isPublished: true, sortOrder: (rows?.length ?? 0) + 1 }

  if (edit) return <Editor kind={kind} init={edit.r} isNew={edit.isNew} existing={rows ?? []} groups={groups} onCancel={() => setEdit(null)}
    onSaved={async t => { setEdit(null); setMsg(t); await load() }} />

  return (
    <>
      <PageHead title={label} sub={rows ? `${rows.filter(r => !r._hidden).length} live · ${rows.filter(r => r._hidden).length} hidden` : 'Loading…'}
        actions={<><Btn onClick={() => setEdit({ r: blank(), isNew: true })} data-testid="new-item">+ Add {kind}</Btn></>} />
      <div className="mb-4 space-y-3">{err && <Notice kind="err">{err}</Notice>}{msg && <Notice>{msg}</Notice>}</div>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_260px]">
        <Input type="search" placeholder={`Search ${label.toLowerCase()} by name, code, formulation`} value={q} onChange={e => setQ(e.target.value)} aria-label="Search" />
        <Select value={group} onChange={e => setGroup(e.target.value)} aria-label="Filter by group">
          <option value="">{kind === 'product' ? 'All groups' : 'All crops'}</option>
          {groups.map(g => <option key={g}>{g}</option>)}
        </Select>
      </div>
      {!rows && !err && <p className="text-ink/60">Loading…</p>}
      <ul className="grid gap-3" data-testid="rows">
        {list.map(r => (
          <li key={r.id} className={`${card} flex flex-wrap items-center gap-4 p-3 pr-4 sm:flex-nowrap`} data-testid={`row-${r.id}`}>
            <img src={r.imageUrl || r.sheetImageUrl || '/images/branding/indus/indus-emblem-transparent.png'} alt="" loading="lazy" className="size-16 shrink-0 rounded-[16px] bg-paper object-contain" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-[16.5px] font-extrabold text-ink">{r.name} <span className="font-sans text-[13px] font-semibold text-ink/50">{r.code}</span></p>
              <p className="truncate text-[13.5px] text-ink/60">{groupFn(r)}{r.formulation ? ` · ${r.formulation}` : ''}</p>
              <div className="mt-1 flex gap-1.5">{r._hidden ? <Badge tone="gray">Hidden</Badge> : <Badge tone="green">Live</Badge>}{r.isFeatured && <Badge tone="gold">Featured</Badge>}</div>
            </div>
            <div className="flex w-full gap-2 sm:w-auto">
              <Btn variant="ghost" className="flex-1 sm:flex-none" onClick={async () => {
                let full = r as Rec
                if (!r._inDb) { const all = (kind === 'product' ? (await import('../../data/products.json')).default : (await import('../../data/seeds.json')).default) as Rec[]; full = { ...(all.find(x => x.id === r.id) ?? {}), ...r } }
                setEdit({ r: { ...full, isPublished: !r._hidden }, isNew: false })
              }}>Edit</Btn>
              <Btn variant="ghost" className="flex-1 sm:flex-none" data-testid={`toggle-${r.id}`} onClick={() => act(async () => {
                let full = r
                if (!r._inDb) { const all = (kind === 'product' ? (await import('../../data/products.json')).default : (await import('../../data/seeds.json')).default) as Rec[]; full = { ...(all.find(x => x.id === r.id) ?? {}), ...r } }
                await setHidden(kind, full, !r._hidden)
              }, r._hidden ? `${r.name} is visible again.` : `${r.name} is hidden from the website.`)}>{r._hidden ? 'Show' : 'Hide'}</Btn>
              <Btn variant="danger" className="flex-1 sm:flex-none" data-testid={`delete-${r.id}`} onClick={() => { if (confirm(`Delete ${r.name}? This removes it from the website.`)) act(() => removeRow(kind, r), `${r.name} deleted.`) }}>Delete</Btn>
            </div>
          </li>
        ))}
        {rows && !list.length && <li className="text-ink/60">Nothing matches.</li>}
      </ul>
      <div className="mt-8"><PublishButton /></div>
    </>
  )
}

function Editor({ kind, init, isNew, existing, groups, onCancel, onSaved }: { kind: Kind; init: Rec; isNew: boolean; existing: Row[]; groups: string[]; onCancel: () => void; onSaved: (msg: string) => void }) {
  const [r, setR] = useState<Rec>(init)
  const [features, setFeatures] = useState(Array.isArray(init.features) ? init.features.join('\n') : '')
  const [specs, setSpecs] = useState(specsToLines(init.specifications))
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [customCats, setCustomCats] = useState<string[]>([])
  useEffect(() => { if (kind === 'product') getCustomCats().then(c => setCustomCats(c.product)).catch(() => {}) }, [kind])
  const catOpts = useMemo(() => optionsFor(buildCats(PRODUCT_BUILTIN, customCats, existing.map(x => x.category)), r.category), [customCats, existing, r.category])
  const createCat = async (name: string) => {
    const fresh = (await getCustomCats()).product
    if (fresh.some(c => catKey(c) === catKey(name))) { setCustomCats(fresh); return }
    await addCustomCat('product', name)
    setCustomCats([...fresh, name])
  }
  const set = (k: string) => (e: { target: { value: string } }) => setR(v => ({ ...v, [k]: e.target.value }))
  const autoSlug = (x: Rec) => slugify(kind === 'product' ? `indus ${x.name} ${x.formulation ?? ''}` : `${x.name} ${x.code}`)

  const save = async () => {
    setErr('')
    if (String(r.name ?? '').trim().length < 2) return setErr('Name is required.')
    if (!String(r.code ?? '').trim()) return setErr('Code is required.')
    const slug = slugify(String(r.slug || autoSlug(r)))
    if (existing.some(x => x.slug === slug && x.id !== r.id)) return setErr(`Another item already uses the web address /${slug}. Change the slug.`)
    let id = r.id
    if (isNew) { id = slugify(kind === 'product' ? `indus-${r.name}` : `${r.code}-${r.name}`); let n = 2; while (existing.some(x => x.id === id)) id = `${id}-${n++}` }
    const rec: Rec = {
      ...r, id, slug, name: String(r.name).trim(), code: String(r.code).trim(),
      sortOrder: Number(r.sortOrder) || 0,
      features: features.split('\n').map(s => s.trim()).filter(Boolean),
      specifications: linesToSpecs(specs),
    }
    if (kind === 'product') { rec.broadGroup = groupOf(String(rec.category)); if (!rec.sheetImageUrl) rec.sheetImageUrl = rec.imageUrl }
    setBusy(true)
    try { await saveRow(kind, rec, isNew); onSaved(`${rec.name} saved.`) } catch (x) { setErr((x as Error).message) } finally { setBusy(false) }
  }

  return (
    <>
      <PageHead title={isNew ? `New ${kind}` : `Edit ${r.name}`} sub={isNew ? 'Fill the details and save. It appears on the website in a few minutes.' : `Web address: /${kind === 'product' ? 'products' : 'seeds'}/${r.slug}`}
        actions={<><Btn variant="ghost" onClick={onCancel}>Cancel</Btn><Btn onClick={save} disabled={busy} data-testid="save">{busy ? 'Saving…' : 'Save'}</Btn></>} />
      {err && <div className="mb-4"><Notice kind="err">{err}</Notice></div>}
      <div className={`${card} grid gap-5 p-5 md:grid-cols-2 md:p-7`}>
        <Field label="Name"><Input name="name" value={r.name ?? ''} onChange={set('name')} /></Field>
        <Field label="Code"><Input name="code" value={r.code ?? ''} onChange={set('code')} placeholder={kind === 'product' ? 'ICC-140' : 'IAS 410'} /></Field>
        {kind === 'product' ? (
          <>
            <CategoryPicker label="Category" name="category" value={String(r.category ?? '')} options={catOpts}
              onChange={v => setR(x => ({ ...x, category: v }))} onCreate={createCat} hint={groupHint(String(r.category ?? ''))} />
            <Field label="Formulation"><Input name="formulation" value={r.formulation ?? ''} onChange={set('formulation')} placeholder="Diafenthiuron 50% WP" /></Field>
          </>
        ) : (
          <>
            <Field label="Crop"><Input name="category" list="crops" value={r.category ?? ''} onChange={set('category')} /><datalist id="crops">{buildCats([], [], [...groups, ...existing.map(x => x.category)]).map(g => <option key={g.value} value={g.value} />)}</datalist></Field>
            <Field label="Crop in Telugu"><Input name="categoryTelugu" value={r.categoryTelugu ?? ''} onChange={set('categoryTelugu')} lang="te" /></Field>
          </>
        )}
        <Field label="Web address (slug)" hint="Leave empty to make it from the name. Changing it changes the page link." className="md:col-span-2">
          <Input name="slug" value={r.slug ?? ''} onChange={set('slug')} placeholder={autoSlug(r)} />
        </Field>
        <Field label="Short description" className="md:col-span-2"><Area name="shortDescription" rows={2} value={r.shortDescription ?? ''} onChange={set('shortDescription')} /></Field>
        <Field label="Full description" className="md:col-span-2"><Area name="description" rows={5} value={r.description ?? ''} onChange={set('description')} /></Field>
        {kind === 'seed' && <Field label="Telugu description" className="md:col-span-2"><Area name="teluguDescription" lang="te" rows={4} value={r.teluguDescription ?? ''} onChange={set('teluguDescription')} /></Field>}
        {kind === 'seed' && ([['cropSeason', 'Season'], ['daysToHarvest', 'Days to harvest'], ['fruitLength', 'Fruit length'], ['averageWeight', 'Average weight']] as const).map(([k, l]) =>
          <Field key={k} label={l}><Input name={k} value={String(r[k] ?? '')} onChange={set(k)} /></Field>)}
        <Field label="Features" hint="One per line." className="md:col-span-2"><Area name="features" rows={5} value={features} onChange={e => setFeatures(e.target.value)} /></Field>
        <Field label="Specifications" hint="One per line, as Label: value" className="md:col-span-2"><Area name="specifications" rows={5} value={specs} onChange={e => setSpecs(e.target.value)} /></Field>
        <ImageField label="Main image" value={r.imageUrl} onChange={v => setR(x => ({ ...x, imageUrl: v }))} folder={kind === 'product' ? 'products' : 'seeds'} />
        <ImageField label="Pack / sheet image" value={r.sheetImageUrl} onChange={v => setR(x => ({ ...x, sheetImageUrl: v }))} folder={kind === 'product' ? 'products' : 'seeds'} />
        <Field label="Sort order" hint="Lower numbers show first."><Input name="sortOrder" type="number" value={r.sortOrder ?? 0} onChange={set('sortOrder')} /></Field>
        <div className="flex flex-col justify-end gap-3">
          <Toggle checked={r.isPublished !== false} onChange={v => setR(x => ({ ...x, isPublished: v }))} label="Show on website" />
          <Toggle checked={!!r.isFeatured} onChange={v => setR(x => ({ ...x, isFeatured: v }))} label="Featured" />
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2"><Btn variant="ghost" onClick={onCancel}>Cancel</Btn><Btn onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</Btn></div>
    </>
  )
}
