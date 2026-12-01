import { useEffect, useState } from 'react'
import { listAdmins, saveAdmin, deleteAdmin, type Rec } from '../store'
import { SUPER_EMAILS } from '../fb'
import { Btn, Field, Input, Select, Badge, PageHead, Notice, card } from '../ui'

export default function Users() {
  const [rows, setRows] = useState<Rec[] | null>(null)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [n, setN] = useState({ uid: '', email: '', role: 'editor' })
  const load = () => listAdmins().then(setRows).catch(x => setErr((x as Error).message))
  useEffect(() => { load() }, [])
  const act = async (fn: () => Promise<unknown>, done: string) => { setErr(''); setMsg(''); try { await fn(); await load(); setMsg(done) } catch (x) { setErr((x as Error).message) } }
  return (
    <>
      <PageHead title="Admin users" sub="Main admins (always allowed): " />
      <p className="-mt-4 mb-5 text-[14px] text-ink/65">{SUPER_EMAILS.join(' · ')}</p>
      <div className="mb-4 space-y-3">{err && <Notice kind="err">{err}</Notice>}{msg && <Notice>{msg}</Notice>}</div>
      <div className={`${card} mb-6 grid gap-4 p-5 md:grid-cols-[1.2fr_1fr_160px_auto] md:items-end`}>
        <Field label="User UID" hint="Firebase console → Authentication → Users → copy User UID"><Input value={n.uid} onChange={e => setN({ ...n, uid: e.target.value.trim() })} /></Field>
        <Field label="Email"><Input type="email" value={n.email} onChange={e => setN({ ...n, email: e.target.value.trim() })} /></Field>
        <Field label="Role"><Select value={n.role} onChange={e => setN({ ...n, role: e.target.value })}><option value="editor">Editor</option><option value="admin">Admin</option><option value="superadmin">Super admin</option></Select></Field>
        <Btn disabled={n.uid.length < 10} onClick={() => act(() => saveAdmin(n.uid, { email: n.email, role: n.role, disabled: false }), 'Admin added.')}>Add</Btn>
      </div>
      <ul className="grid gap-3">
        {(rows ?? []).map(u => (
          <li key={u.id} className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
            <div className="min-w-0"><p className="font-semibold">{u.email || u.name || u.id}</p><p className="truncate text-[12.5px] text-ink/50">{u.id}</p></div>
            <div className="flex flex-wrap items-center gap-2">
              {u.disabled ? <Badge tone="red">Disabled</Badge> : <Badge tone="green">{u.role}</Badge>}
              <Select value={u.role ?? 'editor'} onChange={e => act(() => saveAdmin(u.id, { role: e.target.value }), 'Role changed.')} className="!h-11 w-40" aria-label="Role">
                <option value="editor">Editor</option><option value="admin">Admin</option><option value="superadmin">Super admin</option>
              </Select>
              <Btn variant="ghost" onClick={() => act(() => saveAdmin(u.id, { disabled: !u.disabled }), u.disabled ? 'Enabled.' : 'Disabled.')}>{u.disabled ? 'Enable' : 'Disable'}</Btn>
              <Btn variant="danger" onClick={() => { if (confirm('Remove this admin?')) act(() => deleteAdmin(u.id), 'Removed.') }}>Remove</Btn>
            </div>
          </li>
        ))}
        {rows && !rows.length && <li className="text-ink/60">No extra admins yet.</li>}
      </ul>
    </>
  )
}
