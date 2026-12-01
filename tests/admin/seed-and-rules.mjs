// Seeds the emulators (demo-indus) with test users + data, then checks the LIVE firestore.rules
// deny anonymous / non-admin writes. Run with the emulators up. Never touches the live project.
const AUTH = 'http://127.0.0.1:9099', FS = 'http://127.0.0.1:8080/v1/projects/demo-indus/databases/(default)/documents'
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} ${extra}`) }
const j = (r) => r.json().catch(() => ({}))
const s = v => ({ stringValue: v }), b = v => ({ booleanValue: v })

// reset
await fetch(`${AUTH}/emulator/v1/projects/demo-indus/accounts`, { method: 'DELETE' })
await fetch(`http://127.0.0.1:8080/emulator/v1/projects/demo-indus/databases/(default)/documents`, { method: 'DELETE' })

async function signUp(email, password) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) })
  return j(r)
}
const admin = await signUp('admin@induscropcare.com', 'Admin#12345')
const plain = await signUp('farmer@example.com', 'Farmer#12345')
const editor = await signUp('editor@example.com', 'Editor#12345')
check('test users created', !!admin.idToken && !!plain.idToken && !!editor.idToken)

const owner = { 'Content-Type': 'application/json', Authorization: 'Bearer owner' }
// editor is an admin via adminUsers doc (role editor), like the live rules allow
await fetch(`${FS}/adminUsers?documentId=${editor.localId}`, { method: 'POST', headers: owner, body: JSON.stringify({ fields: { email: s('editor@example.com'), role: s('editor') } }) })
// one older (pre-v2) published product doc, like the live project has: must NOT override bundled data
await fetch(`${FS}/products?documentId=indus-abola`, { method: 'POST', headers: owner, body: JSON.stringify({ fields: { name: s('OLD ABOLA'), slug: s('indus-abola-old'), isPublished: b(true), updatedAt: { timestampValue: '2026-10-24T15:26:30Z' } } }) })
// an unpublished product
await fetch(`${FS}/products?documentId=secret-draft`, { method: 'POST', headers: owner, body: JSON.stringify({ fields: { name: s('Draft'), isPublished: b(false), updatedAt: { timestampValue: new Date().toISOString() } } }) })

const as = t => ({ 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}) })
const post = (path, fields, t) => fetch(`${FS}/${path}`, { method: 'POST', headers: as(t), body: JSON.stringify({ fields }) })

check('anonymous cannot create product', (await post('products', { name: s('x'), isPublished: b(true) })).status === 403)
check('anonymous cannot write siteSettings', (await post('siteSettings', { phone: s('1') })).status === 403)
check('anonymous cannot write gallery', (await post('gallery', { title: s('x'), isPublished: b(true) })).status === 403)
check('anonymous cannot write adminUsers', (await post('adminUsers', { role: s('superadmin') })).status === 403)
check('plain user cannot create product', (await post('products', { name: s('x'), isPublished: b(true) }, plain.idToken)).status === 403)
check('plain user cannot make self admin', (await fetch(`${FS}/adminUsers?documentId=${plain.localId}`, { method: 'POST', headers: as(plain.idToken), body: JSON.stringify({ fields: { role: s('superadmin') } }) })).status === 403)
check('editor (adminUsers role) can create product', (await post('products', { name: s('Editor item'), isPublished: b(false) }, editor.idToken)).status === 200)
check('editor cannot manage admin users', (await post('adminUsers', { role: s('admin') }, editor.idToken)).status === 403)
check('anonymous cannot read unpublished product', (await fetch(`${FS}/products/secret-draft`)).status === 403)
check('anonymous can read siteSettings', (await fetch(`${FS}/siteSettings`)).status === 200)
check('anonymous cannot list enquiries', (await fetch(`${FS}/enquiries`)).status === 403)
const enq = { name: s('Rules Test'), phone: s('9876543210'), status: s('new'), message: s('hi'), createdAt: { timestampValue: new Date().toISOString() } }
check('anonymous valid enquiry is accepted', (await post('enquiries', enq)).status === 200)
check('enquiry with extra field (pageUrl) is denied', (await post('enquiries', { ...enq, pageUrl: s('/x') })).status === 403)
check('enquiry with status handled is denied', (await post('enquiries', { ...enq, status: s('handled') })).status === 403)
check('enquiry without phone is denied', (await post('enquiries', { name: s('No Phone'), status: s('new') })).status === 403)
// clean the rules-test enquiry so E2E sees only its own
const list = await j(await fetch(`${FS}/enquiries`, { headers: owner }))
for (const d of list.documents ?? []) await fetch(`http://127.0.0.1:8080/v1/${d.name}`, { method: 'DELETE', headers: owner })
await fetch(`${FS}/products/indus-x`, { method: 'DELETE', headers: owner })

const fail = results.filter(r => !r.ok).length
console.log(`\nrules: ${results.length - fail} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
