import { useEffect, useMemo, useState } from 'react'
import { listRows, saveRow, setHidden, removeRow, slugify, uploadImage, uploadVideo, videoProblem, posterOf, getCustomCats, addCustomCat, removeCustomCat, VIDEO_MAX_MB, type Row, type Rec } from '../store'
import { Btn, Field, Input, Area, Select, Toggle, Badge, PageHead, Notice, card } from '../ui'
import { buildCats, optionsFor, catKey, GALLERY_BUILTIN, type CatOption } from '../categories'
import CategoryPicker from '../CategoryPicker'

const isVideo = (r: Rec) => r.mediaType === 'video' && !!r.videoUrl

/** Gallery category list: built-ins, admin-made (siteSettings/categories.gallery) and any spelling items already use. */
function useGalleryCats(rows: Row[] | null) {
  const [custom, setCustom] = useState<string[]>([])
  const reload = () => getCustomCats().then(c => { setCustom(c.gallery); return c.gallery })
  useEffect(() => { reload().catch(() => {}) }, [])
  const opts = useMemo(() => buildCats(GALLERY_BUILTIN, custom, (rows ?? []).map(r => r.category)), [custom, rows])
  const create = async (name: string) => {
    const fresh = await reload()
    if (fresh.some(c => catKey(c) === catKey(name))) return
    await addCustomCat('gallery', name)
    setCustom([...fresh, name])
  }
  /** Blocks (returns a message) while any item, hidden ones included, still uses the category. */
  const remove = async (name: string, all: Rec[]): Promise<string | null> => {
    if (GALLERY_BUILTIN.some(b => catKey(b) === catKey(name))) return 'Built-in categories cannot be deleted.'
    const used = all.filter(r => catKey(r.category) === catKey(name)).length
    if (used) return `${used} gallery item${used === 1 ? '' : 's'} still use${used === 1 ? 's' : ''} "${name}". Move ${used === 1 ? 'it' : 'them'} to another category first, then delete it.`
    const fresh = await reload()
    await Promise.all(fresh.filter(c => catKey(c) === catKey(name)).map(c => removeCustomCat('gallery', c)))
    await reload()
    return null
  }
  return { opts, create, remove }
}

export default function GalleryAdmin() {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [cat, setCat] = useState('')
  const [edit, setEdit] = useState<{ r: Rec; isNew: boolean } | null>(null)
  const [confirmDel, setConfirmDel] = useState<string | null>(null)
  const cats = useGalleryCats(rows)
  const load = () => listRows('gallery').then(r => setRows(r.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)))).catch(x => setErr((x as Error).message))
  useEffect(() => { load() }, [])
  const act = async (fn: () => Promise<unknown>, done: string) => { setErr(''); setMsg(''); try { await fn(); await load(); setMsg(done) } catch (x) { setErr((x as Error).message) } }

  if (edit) return <Editor init={edit.r} isNew={edit.isNew} existing={rows ?? []} cats={cats} onCancel={() => setEdit(null)} onSaved={async t => { setEdit(null); setMsg(t); await load() }} />
  const list = (rows ?? []).filter(r => !cat || catKey(r.category) === catKey(cat))
  const videos = (rows ?? []).filter(r => !r._hidden && isVideo(r)).length
  return (
    <>
      <PageHead title="Gallery" sub={rows ? `${rows.filter(r => !r._hidden).length} items live${videos ? ` (${videos} video${videos === 1 ? '' : 's'})` : ''}` : 'Loading…'}
        actions={<Btn data-testid="new-photo" onClick={() => setEdit({ r: { id: '', title: '', caption: '', description: '', altText: '', category: GALLERY_BUILTIN[0], imageUrl: '', mediaType: 'image', isPublished: true, sortOrder: (rows?.length ?? 0) + 1 }, isNew: true })}>+ Add photo or video</Btn>} />
      <div className="mb-4 space-y-3">{err && <Notice kind="err">{err}</Notice>}{msg && <Notice>{msg}</Notice>}</div>
      <Select value={cat} onChange={e => setCat(e.target.value)} aria-label="Filter by category" className="mb-5 max-w-sm"><option value="">All categories</option>{cats.opts.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}</Select>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map(r => (
          <li key={r.id} className={`${card} overflow-hidden`} data-testid={`g-${r.id}`}>
            <div className="relative">
              {r.posterUrl || r.imageUrl
                ? <img src={r.posterUrl || r.imageUrl} alt={r.altText ?? r.title} loading="lazy" className={`aspect-[4/3] w-full bg-paper object-cover ${r._hidden ? 'opacity-40 grayscale' : ''}`} />
                : <div className="grid aspect-[4/3] w-full place-items-center bg-ink/80 text-sm font-semibold text-white/80">Video</div>}
              {isVideo(r) && <span className="absolute left-3 top-3"><Badge tone="gold">▶ Video</Badge></span>}
            </div>
            <div className="p-4">
              <p className="line-clamp-1 font-display font-extrabold">{r.title}</p>
              <p className="line-clamp-1 text-[13.5px] text-ink/60">{r.category} · #{r.sortOrder ?? '-'}</p>
              <div className="mt-2">{r._hidden ? <Badge tone="gray">Hidden</Badge> : <Badge tone="green">Live</Badge>}</div>
              {confirmDel === r.id ? (
                <div className="mt-3 rounded-[18px] bg-red-50/70 p-3" role="alertdialog" aria-label="Confirm delete">
                  <p className="text-[13.5px] font-medium text-ink/85">Delete this {isVideo(r) ? 'video' : 'photo'} from the website?</p>
                  <div className="mt-2 flex gap-2">
                    <Btn variant="danger" className="flex-1" data-testid={`gdelete-yes-${r.id}`} onClick={() => { setConfirmDel(null); act(() => removeRow('gallery', r), isVideo(r) ? 'Video deleted.' : 'Photo deleted.') }}>Delete</Btn>
                    <Btn variant="ghost" className="flex-1" onClick={() => setConfirmDel(null)}>Keep</Btn>
                  </div>
                </div>
              ) : (
                <div className="mt-3 flex gap-2">
                  <Btn variant="ghost" className="flex-1" onClick={() => setEdit({ r: { ...r, isPublished: !r._hidden }, isNew: false })}>Edit</Btn>
                  <Btn variant="ghost" className="flex-1" data-testid={`gtoggle-${r.id}`} onClick={() => act(() => setHidden('gallery', r, !r._hidden), `${isVideo(r) ? 'Video' : 'Photo'} ${r._hidden ? 'is visible again.' : 'hidden from the website.'}`)}>{r._hidden ? 'Show' : 'Hide'}</Btn>
                  <Btn variant="danger" data-testid={`gdelete-${r.id}`} onClick={() => setConfirmDel(r.id)}>Delete</Btn>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

type Cats = { opts: CatOption[]; create: (n: string) => Promise<void>; remove: (n: string, all: Rec[]) => Promise<string | null> }

function MediaField({ r, setR }: { r: Rec; setR: (f: (x: Rec) => Rec) => void }) {
  const [busy, setBusy] = useState<'' | 'image' | 'video'>('')
  const [pct, setPct] = useState(0)
  const [err, setErr] = useState('')
  const video = isVideo(r)
  const pickImage = async (f: File) => {
    setBusy('image'); setErr('')
    try { const url = await uploadImage(f, 'gallery'); setR(x => ({ ...x, mediaType: 'image', imageUrl: url, videoUrl: undefined, posterUrl: undefined, width: undefined, height: undefined })) }
    catch (x) { setErr((x as Error).message) } finally { setBusy('') }
  }
  const pickVideo = async (f: File) => {
    const bad = videoProblem(f)
    if (bad) return setErr(bad)
    setBusy('video'); setErr(''); setPct(0)
    try {
      const v = await uploadVideo(f, 'gallery', setPct)
      // imageUrl carries the poster so older code paths (lists, link previews) still get a picture
      setR(x => ({ ...x, mediaType: 'video', videoUrl: v.videoUrl, posterUrl: v.posterUrl, imageUrl: v.posterUrl || x.imageUrl || '', width: v.width, height: v.height }))
    } catch (x) { setErr((x as Error).message) } finally { setBusy('') }
  }
  const btn = 'inline-flex min-h-11 cursor-pointer items-center rounded-full bg-white px-5 text-[14.5px] font-semibold text-leaf-800 ring-1 ring-ink/15 hover:ring-leaf-700/50 focus-within:ring-2 focus-within:ring-leaf-500'
  return (
    <div>
      <span className="mb-1.5 block text-[13px] font-semibold text-ink/75">Photo or video</span>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="grid aspect-video w-full shrink-0 place-items-center overflow-hidden rounded-[20px] border border-ink/10 bg-paper sm:w-64">
          {video
            ? <video key={r.videoUrl} src={r.videoUrl} poster={r.posterUrl || undefined} controls playsInline preload="metadata" data-testid="video-preview" className="size-full bg-black object-contain" />
            : r.imageUrl ? <img src={r.imageUrl} alt="Preview" data-testid="img-preview" className="size-full object-contain" /> : <span className="text-xs text-ink/45">Nothing uploaded yet</span>}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <label className={`${btn} ${busy ? 'pointer-events-none opacity-50' : ''}`}>
              {busy === 'image' ? 'Uploading…' : 'Upload image'}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={!!busy} data-testid="upload-gallery"
                onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) pickImage(f) }} />
            </label>
            <label className={`${btn} ${busy ? 'pointer-events-none opacity-50' : ''}`}>
              {busy === 'video' ? `Uploading… ${pct}%` : 'Upload video'}
              <input type="file" accept="video/mp4,video/webm,.mp4,.webm" className="sr-only" disabled={!!busy} data-testid="upload-gallery-video"
                onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) pickVideo(f) }} />
            </label>
          </div>
          <p className="text-[12.5px] text-ink/55">Photos: JPG, PNG or WebP up to 10 MB. Videos: MP4 or WebM up to {VIDEO_MAX_MB} MB.</p>
          {busy === 'video' && <div className="h-2 overflow-hidden rounded-full bg-ink/10" role="progressbar" aria-label="Video upload" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-leaf-700 transition-[width]" style={{ width: `${pct}%` }} /></div>}
          {video
            ? <Input value={r.videoUrl ?? ''} onChange={e => { const v = e.target.value; setR(x => ({ ...x, videoUrl: v, posterUrl: posterOf(v) || x.posterUrl })) }} placeholder="or paste a video URL" aria-label="Video URL" />
            : <Input value={r.imageUrl ?? ''} onChange={e => { const v = e.target.value; setR(x => ({ ...x, imageUrl: v })) }} placeholder="or paste an image URL" aria-label="Photo URL" />}
          {video && <Btn variant="ghost" className="!min-h-9 !px-4 text-[13px]" onClick={() => setR(x => ({ ...x, mediaType: 'image', videoUrl: undefined, posterUrl: undefined, imageUrl: '' }))}>Remove video</Btn>}
          {err && <p role="alert" className="text-[13px] font-medium text-red-700" data-testid="media-err">{err}</p>}
        </div>
      </div>
    </div>
  )
}

function Editor({ init, isNew, existing, cats, onCancel, onSaved }: { init: Rec; isNew: boolean; existing: Row[]; cats: Cats; onCancel: () => void; onSaved: (m: string) => void }) {
  const [r, setR] = useState<Rec>(init)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k: string) => (e: { target: { value: string } }) => setR(v => ({ ...v, [k]: e.target.value }))
  const opts = useMemo(() => optionsFor(cats.opts, r.category), [cats.opts, r.category])
  const video = isVideo(r)
  const save = async () => {
    setErr('')
    if (!video && !r.imageUrl) return setErr('Please upload a photo or a video.')
    if (String(r.title ?? '').trim().length < 2) return setErr('Title is required.')
    if (!String(r.category ?? '').trim()) return setErr('Please choose a category.')
    let id = r.id
    if (isNew) { id = `g-${slugify(r.title).slice(0, 50)}`; let n = 2; while (existing.some(x => x.id === id)) id = `${id}-${n++}` }
    const rec: Rec = { ...r, id, title: String(r.title).trim(), caption: r.caption || r.description || '', altText: r.altText || r.title, sortOrder: Number(r.sortOrder) || 0, mediaType: video ? 'video' : 'image' }
    if (!video) { delete rec.videoUrl; delete rec.posterUrl }
    setBusy(true)
    try { await saveRow('gallery', rec, isNew); onSaved(video ? 'Video saved.' : 'Photo saved.') } catch (x) { setErr((x as Error).message) } finally { setBusy(false) }
  }
  return (
    <>
      <PageHead title={isNew ? 'New gallery item' : video ? 'Edit video' : 'Edit photo'} actions={<><Btn variant="ghost" onClick={onCancel}>Cancel</Btn><Btn onClick={save} disabled={busy} data-testid="save">{busy ? 'Saving…' : 'Save'}</Btn></>} />
      {err && <div className="mb-4"><Notice kind="err">{err}</Notice></div>}
      <div className={`${card} grid gap-5 p-5 md:grid-cols-2 md:p-7`}>
        <div className="md:col-span-2"><MediaField r={r} setR={setR} /></div>
        <Field label="Title"><Input name="title" value={r.title ?? ''} onChange={set('title')} /></Field>
        <CategoryPicker label="Category" name="category" value={String(r.category ?? '')} options={opts}
          onChange={v => setR(x => ({ ...x, category: v }))} onCreate={cats.create}
          onDelete={async n => {
            const blocked = await cats.remove(n, existing)
            if (!blocked && catKey(r.category) === catKey(n)) setR(x => ({ ...x, category: GALLERY_BUILTIN[0] }))
            return blocked
          }} />
        <Field label="Caption" className="md:col-span-2"><Area name="caption" rows={2} value={r.caption ?? ''} onChange={set('caption')} /></Field>
        <Field label="Alt text (for Google and screen readers)" className="md:col-span-2"><Input name="altText" value={r.altText ?? ''} onChange={set('altText')} /></Field>
        <Field label="Order" hint="Lower numbers show first."><Input name="sortOrder" type="number" value={r.sortOrder ?? 0} onChange={set('sortOrder')} /></Field>
        <div className="flex items-end"><Toggle checked={r.isPublished !== false} onChange={v => setR(x => ({ ...x, isPublished: v }))} label="Show on website" /></div>
      </div>
    </>
  )
}
