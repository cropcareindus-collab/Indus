// POST /api/publish  (Authorization: Bearer <Firebase ID token>)
// Verifies the caller is an Indus admin, then triggers a Vercel rebuild via the deploy hook.
// Env (Vercel → Settings → Environment Variables): VERCEL_DEPLOY_HOOK_URL (required).
const API_KEY = process.env.FIREBASE_WEB_API_KEY || 'AIzaSyCOCzyOpTcAb3lG1HS_3KKKSUF2--uMqAE'
const PROJECT = process.env.FIREBASE_PROJECT_ID || 'indas-agri-seeds-ind-pvt-ltd'
// Must match isSuperAdminEmail() in firestore.rules.
const SUPER = ['admin@induscropcare.com', 'info@induscropcare.com', 'indusagriseedspl@gmail.com']
const ROLES = ['admin', 'superadmin', 'editor']

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
let last = 0

export async function POST(request: Request) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')
  if (token.length < 100) return json(401, { error: 'Please sign in again.' })

  // 1. Token → user (Google verifies signature, expiry and project).
  const lookup = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${API_KEY}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: token }),
  })
  if (!lookup.ok) return json(401, { error: 'Session expired. Please sign in again.' })
  const user = ((await lookup.json()) as { users?: { localId: string; email?: string; disabled?: boolean }[] }).users?.[0]
  if (!user || user.disabled) return json(401, { error: 'Session expired. Please sign in again.' })

  // 2. Admin check, same as the Firestore rules: super-admin email, or adminUsers/{uid} with an admin role.
  let ok = !!user.email && SUPER.includes(user.email.toLowerCase())
  if (!ok) {
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/adminUsers/${encodeURIComponent(user.localId)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (r.ok) {
      const f = ((await r.json()) as { fields?: Record<string, { stringValue?: string; booleanValue?: boolean }> }).fields || {}
      ok = f.disabled?.booleanValue !== true && ROLES.includes(f.role?.stringValue || '')
    }
  }
  if (!ok) return json(403, { error: 'This account is not an admin.' })

  const hook = process.env.VERCEL_DEPLOY_HOOK_URL
  if (!hook) return json(500, { error: 'Publishing is not set up yet (VERCEL_DEPLOY_HOOK_URL missing in Vercel).' })
  if (Date.now() - last < 30_000) return json(429, { error: 'A rebuild was just started. Please wait a minute.' })
  last = Date.now()
  const h = await fetch(hook, { method: 'POST' })
  if (!h.ok) return json(502, { error: `Vercel did not accept the rebuild (${h.status}).` })
  return json(200, { message: 'Website rebuild started. Updated pages go live in about 2-3 minutes.' })
}

export function GET() { return json(405, { error: 'Use POST.' }) }
