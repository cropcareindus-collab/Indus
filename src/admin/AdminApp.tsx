import { createContext, useContext, useEffect, useRef, useState, type FormEvent } from 'react'
import { Routes, Route, NavLink, Navigate, Link } from 'react-router-dom'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, type User } from 'firebase/auth'
import { auth, roleOf, type Role } from './fb'
import { Btn, Field, Input, Notice, card, PageHead, Badge } from './ui'
import { listRows, listEnquiries, publishSite, type Rec } from './store'
import Catalog from './pages/Catalog'
import GalleryAdmin from './pages/GalleryAdmin'
import Enquiries from './pages/Enquiries'
import Settings from './pages/Settings'
import Users from './pages/Users'

type Session = { user: User; role: Role }
const Ctx = createContext<Session | null>(null)
export const useSession = () => useContext(Ctx)!

function useNoIndex() {
  useEffect(() => {
    document.title = 'Admin | Indus Crop Care'
    let m = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null
    if (!m) { m = document.createElement('meta'); m.name = 'robots'; document.head.appendChild(m) }
    m.content = 'noindex, nofollow'
  }, [])
}

export default function AdminApp() {
  useNoIndex()
  const [state, setState] = useState<{ loading: boolean; user: User | null; role: Role }>({ loading: true, user: null, role: null })
  useEffect(() => onAuthStateChanged(auth, async u => {
    if (!u) return setState({ loading: false, user: null, role: null })
    setState({ loading: false, user: u, role: await roleOf(u) })
  }), [])

  if (state.loading) return <div className="grid min-h-screen place-items-center bg-paper text-ink/60">Loading…</div>
  if (!state.user) return <Login />
  if (!state.role) return <Denied email={state.user.email ?? ''} />
  return (
    <Ctx.Provider value={{ user: state.user, role: state.role }}>
      <Shell />
    </Ctx.Provider>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <img src="/images/branding/indus/indus-logo.png" alt="Indus Crop Care" className="h-10 w-auto rounded-xl bg-white px-1.5 py-1" />
      <span className="font-display text-[15px] font-extrabold leading-tight text-ink">Admin<span className="block text-[12px] font-semibold text-ink/55">Indus Crop Care</span></span>
    </div>
  )
}

function Login() {
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(''); setMsg(''); setBusy(true)
    try { await signInWithEmailAndPassword(auth, email.trim(), pw) }
    catch (x) {
      const c = (x as { code?: string }).code ?? ''
      setErr(/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c) ? 'Wrong email or password.' : /too-many/.test(c) ? 'Too many attempts. Please wait a minute and try again.' : 'Could not sign in. Check your internet and try again.')
    } finally { setBusy(false) }
  }
  const reset = async () => {
    setErr(''); setMsg('')
    if (!/\S+@\S+\.\S+/.test(email)) return setErr('Type your email above first, then tap "Forgot password".')
    try { await sendPasswordResetEmail(auth, email.trim()); setMsg('If this email has an admin account, a reset link is on its way.') }
    catch { setMsg('If this email has an admin account, a reset link is on its way.') }
  }
  return (
    <div className="grid min-h-screen place-items-center bg-[radial-gradient(120%_80%_at_50%_0%,#e3f4ea_0%,#faf8f2_60%)] px-4 py-10">
      <form onSubmit={submit} className={`${card} w-full max-w-[420px] p-7 md:p-9`} noValidate>
        <Brand />
        <h1 className="mt-7 font-display text-[28px] font-extrabold tracking-[-0.03em] text-ink">Sign in</h1>
        <p className="mt-1 text-[15px] text-ink/60">Manage products, seeds, gallery and enquiries.</p>
        <div className="mt-6 space-y-4">
          <Field label="Email"><Input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required name="email" /></Field>
          <PasswordField value={pw} onChange={setPw} />
          {err && <Notice kind="err">{err}</Notice>}
          {msg && <Notice>{msg}</Notice>}
          <Btn type="submit" className="w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Btn>
          <button type="button" onClick={reset} className="block w-full py-2 text-center text-[14px] font-semibold text-leaf-700 hover:underline">Forgot password?</button>
        </div>
        <p className="mt-4 text-center text-[13px] text-ink/50"><Link to="/" className="hover:underline">← Back to website</Link></p>
      </form>
    </div>
  )
}

/** Reveal lasts exactly this long, then the field masks itself again. */
const REVEAL_MS = 1000

/**
 * Password with an always-visible eye button. The browser's own reveal icon (Edge ::-ms-reveal) is hidden:
 * it only shows while typing in a focused, freshly filled field and vanishes on blur, which is why the old
 * field's eye "disappeared". The value lives only in React state; it is never logged or stored.
 */
function PasswordField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [shown, setShown] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const stop = () => { if (timer.current !== undefined) { window.clearTimeout(timer.current); timer.current = undefined } }
  useEffect(() => stop, [])
  const toggle = () => {
    stop()
    if (shown) return setShown(false)
    setShown(true)
    timer.current = window.setTimeout(() => { timer.current = undefined; setShown(false) }, REVEAL_MS)
  }
  return (
    <div>
      <label htmlFor="admin-password" className="mb-1.5 block text-[13px] font-semibold text-ink/75">Password</label>
      <div className="relative">
        <Input id="admin-password" type={shown ? 'text' : 'password'} autoComplete="current-password" value={value} onChange={e => onChange(e.target.value)}
          required name="password" spellCheck={false} autoCapitalize="off" autoCorrect="off"
          className="!pr-14 [&::-ms-clear]:hidden [&::-ms-reveal]:hidden" />
        <button type="button" onClick={toggle} aria-label={shown ? 'Hide password' : 'Show password'} aria-pressed={shown} aria-controls="admin-password"
          title={shown ? 'Hide password' : 'Show password (1 second)'} data-testid="pw-toggle"
          className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-ink/60 transition hover:bg-leaf-50 hover:text-leaf-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf-500">
          {shown ? (
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A9.8 9.8 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2.5 12 2.5 12s3.5 7 9.5 7a9.6 9.6 0 0 0 5.4-1.6" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" /><circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
    </div>
  )
}

function Denied({ email }: { email: string }) {
  return (
    <div className="grid min-h-screen place-items-center bg-paper px-4">
      <div className={`${card} max-w-[440px] p-8 text-center`}>
        <Brand />
        <h1 className="mt-6 font-display text-2xl font-extrabold">No admin access</h1>
        <p className="mt-2 text-[15px] text-ink/65"><b>{email}</b> is signed in but is not an admin. Ask the main admin to add you.</p>
        <Btn className="mt-6" variant="ghost" onClick={() => signOut(auth)}>Sign out</Btn>
      </div>
    </div>
  )
}

const NAV = [
  ['', 'Dashboard'], ['products', 'Products'], ['seeds', 'Seeds'], ['gallery', 'Gallery'], ['enquiries', 'Enquiries'], ['settings', 'Site settings'],
] as const

function Shell() {
  const { user, role } = useSession()
  const nav = role === 'superadmin' ? [...NAV, ['users', 'Admin users'] as const] : NAV
  const link = ({ isActive }: { isActive: boolean }) => `whitespace-nowrap rounded-full px-4 py-2.5 text-[14.5px] font-semibold transition ${isActive ? 'bg-leaf-700 text-white' : 'text-ink/70 hover:bg-leaf-50 hover:text-leaf-800'}`
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 z-20 border-b border-ink/10 bg-white lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-6 lg:py-6">
          <Brand />
          <Btn variant="ghost" className="lg:hidden !min-h-10 !px-4" onClick={() => signOut(auth)}>Sign out</Btn>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-4">
          {nav.map(([to, l]) => <NavLink key={to} to={`/admin${to ? '/' + to : ''}`} end={!to} className={link}>{l}</NavLink>)}
        </nav>
        <div className="hidden px-6 pt-6 lg:block">
          <p className="truncate text-[13px] text-ink/60" title={user.email ?? ''}>{user.email}</p>
          <Badge tone="gold">{role}</Badge>
          <Btn variant="ghost" className="mt-4 w-full" onClick={() => signOut(auth)}>Sign out</Btn>
          <a href="/" target="_blank" rel="noopener" className="mt-3 block text-center text-[13px] font-semibold text-leaf-700 hover:underline">View website ↗</a>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-6 md:px-8 md:py-10">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Catalog kind="product" />} />
          <Route path="seeds" element={<Catalog kind="seed" />} />
          <Route path="gallery" element={<GalleryAdmin />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="settings" element={<Settings />} />
          <Route path="users" element={role === 'superadmin' ? <Users /> : <Navigate to="/admin" replace />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export function PublishButton() {
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; t: string } | null>(null)
  return (
    <div className="space-y-3">
      <Btn variant="gold" disabled={busy} data-testid="publish" onClick={async () => {
        setBusy(true); setMsg(null)
        try { setMsg({ kind: 'ok', t: await publishSite() }) } catch (x) { setMsg({ kind: 'err', t: (x as Error).message }) } finally { setBusy(false) }
      }}>{busy ? 'Starting…' : 'Publish website'}</Btn>
      {msg && <Notice kind={msg.kind}>{msg.t}</Notice>}
    </div>
  )
}

function Dashboard() {
  const [d, setD] = useState<{ products: number; seeds: number; gallery: number; enq: Rec[] } | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    Promise.all([listRows('product'), listRows('seed'), listRows('gallery'), listEnquiries()])
      .then(([p, s, g, e]) => setD({ products: p.filter(x => !x._hidden).length, seeds: s.filter(x => !x._hidden).length, gallery: g.filter(x => !x._hidden).length, enq: e }))
      .catch(x => setErr(String((x as Error).message)))
  }, [])
  const tiles: [string, number | string, string][] = d ? [
    ['Products live', d.products, '/admin/products'], ['Seeds live', d.seeds, '/admin/seeds'], ['Gallery photos', d.gallery, '/admin/gallery'],
    ['New enquiries', d.enq.filter(e => e.status === 'new').length, '/admin/enquiries'],
  ] : []
  return (
    <>
      <PageHead title="Dashboard" sub="Changes show on the website within minutes. Press Publish to refresh Google-facing pages too." actions={<PublishButton />} />
      {err && <Notice kind="err">{err}</Notice>}
      {!d && !err && <p className="text-ink/60">Loading…</p>}
      {d && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {tiles.map(([l, n, to]) => (
              <Link key={l} to={to} className={`${card} p-5 transition hover:-translate-y-0.5`} data-testid={`tile-${l}`}>
                <p className="text-[13px] font-semibold text-ink/60">{l}</p>
                <p className="mt-2 font-display text-[34px] font-extrabold text-leaf-800">{n}</p>
              </Link>
            ))}
          </div>
          <section className={`${card} mt-6 p-5 md:p-6`}>
            <div className="flex items-center justify-between"><h2 className="font-display text-xl font-extrabold">Recent enquiries</h2><Link to="/admin/enquiries" className="text-[14px] font-semibold text-leaf-700 hover:underline">See all</Link></div>
            <ul className="mt-4 divide-y divide-ink/10">
              {d.enq.slice(0, 6).map(e => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <span className="min-w-0"><b className="text-ink">{e.name || e.fullName || e.customerName}</b> <span className="text-ink/60">· {e.phone}</span><span className="block truncate text-[13.5px] text-ink/60">{e.interestedProduct || e.productName || ''} {e.createdAt ? '· ' + new Date(e.createdAt).toLocaleString('en-IN') : ''}</span></span>
                  <Badge tone={e.status === 'new' ? 'gold' : 'green'}>{e.status ?? 'new'}</Badge>
                </li>
              ))}
              {!d.enq.length && <li className="py-3 text-ink/60">No enquiries yet.</li>}
            </ul>
          </section>
        </>
      )}
    </>
  )
}
