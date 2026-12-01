// Unit test for api/publish.ts with fetch mocked (no network, no real deploy hook).
// Run: node --experimental-strip-types tests/admin/publish-test.mjs
const results = []
const check = (n, ok, x = '') => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n} ${x}`) }
let calls = []
let user = { localId: 'u1', email: 'admin@induscropcare.com' }, adminDoc = null, lookupOk = true
globalThis.fetch = async (url, init = {}) => {
  url = String(url); calls.push(url)
  if (url.includes('accounts:lookup')) return new Response(JSON.stringify(lookupOk ? { users: [user] } : { error: {} }), { status: lookupOk ? 200 : 400 })
  if (url.includes('/adminUsers/')) return adminDoc ? new Response(JSON.stringify({ fields: adminDoc }), { status: 200 }) : new Response('{}', { status: 403 })
  if (url.startsWith('https://api.vercel.com/hook')) return new Response('{}', { status: 201 })
  throw new Error('unexpected ' + url)
}
const { POST } = await import('../../api/publish.ts')
const req = t => new Request('http://x/api/publish', { method: 'POST', headers: t ? { Authorization: `Bearer ${t}` } : {} })
const T = 'x'.repeat(200)
let r = await POST(req()); check('no token -> 401', r.status === 401)
lookupOk = false; r = await POST(req(T)); check('invalid token -> 401', r.status === 401); lookupOk = true
user = { localId: 'u2', email: 'someone@gmail.com' }; r = await POST(req(T)); check('non-admin -> 403', r.status === 403)
adminDoc = { role: { stringValue: 'editor' }, disabled: { booleanValue: true } }; r = await POST(req(T)); check('disabled admin -> 403', r.status === 403)
adminDoc = { role: { stringValue: 'editor' } }; delete process.env.VERCEL_DEPLOY_HOOK_URL; r = await POST(req(T)); check('editor, hook missing -> 500 with clear message', r.status === 500 && /VERCEL_DEPLOY_HOOK_URL/.test((await r.json()).error))
process.env.VERCEL_DEPLOY_HOOK_URL = 'https://api.vercel.com/hooks/test'; calls = []; r = await POST(req(T)); check('editor -> 200 and hook called', r.status === 200 && calls.some(c => c.startsWith('https://api.vercel.com/hook')))
r = await POST(req(T)); check('second publish within 30 s -> 429', r.status === 429)
const f = results.filter(x => !x).length
console.log(`\npublish: ${results.length - f} passed, ${f} failed`); process.exit(f ? 1 : 0)
