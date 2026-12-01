// Shared by the browser (src/lib/live.ts) and the build (scripts/fetch-live.mjs).
// The bundled JSON in src/data is the baseline. A Firestore doc only overrides it when the
// v2 admin saved it after BASELINE, so old pre-v2 docs in the live project never undo v2 content.
export const BASELINE = '2026-12-01T00:00:00.000Z'
export const PROD_PROJECT = 'indas-agri-seeds-ind-pvt-ltd'
export const SEED_GROUP = 'Seeds'

export const fsBase = (project, emulatorHost) =>
  `${emulatorHost ? `http://${emulatorHost}` : 'https://firestore.googleapis.com'}/v1/projects/${project}/databases/(default)/documents`

function val(v) {
  if (!v || typeof v !== 'object') return null
  if ('stringValue' in v) return v.stringValue
  if ('integerValue' in v) return Number(v.integerValue)
  if ('doubleValue' in v) return v.doubleValue
  if ('booleanValue' in v) return v.booleanValue
  if ('timestampValue' in v) return v.timestampValue
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val)
  if ('mapValue' in v) return decodeFields(v.mapValue.fields || {})
  return null
}
export const decodeFields = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, val(v)]))
export const decodeDoc = d => ({ ...decodeFields(d.fields), id: d.name.split('/').pop() })

export const isFresh = d => !!d && typeof d.updatedAt === 'string' && d.updatedAt > BASELINE
export const isSeedDoc = d => d.broadGroup === SEED_GROUP

/** Published docs of one collection (public read needs the isPublished filter, per the live rules). */
export const publishedQuery = collectionId => ({
  structuredQuery: {
    from: [{ collectionId }],
    where: { fieldFilter: { field: { fieldPath: 'isPublished' }, op: 'EQUAL', value: { booleanValue: true } } },
    limit: 1000,
  },
})

function mergeList(base, docs, hidden) {
  const out = base.map(x => x)
  const at = new Map(out.map((x, i) => [x.id, i]))
  for (const d of docs) {
    if (!isFresh(d)) continue
    const i = at.get(d.id)
    if (d.isPublished === false) { if (i !== undefined) out[i] = null; continue }
    if (i !== undefined) out[i] = { ...out[i], ...d }
    else { at.set(d.id, out.length); out.push(d) }
  }
  return out.filter(x => x && !hidden.has(x.id) && x.isPublished !== false)
}

/**
 * @param bundle {products, seeds, gallery, general}
 * @param live {products: doc[], gallery: doc[], settings: {general?, catalogVisibility?}}
 */
export function mergeLive(bundle, live) {
  const vis = live.settings?.catalogVisibility || {}
  const hidden = new Set([...(vis.hiddenIds || []), ...(vis.deletedIds || [])])
  const docs = live.products || []
  const g = live.settings?.general
  return {
    products: mergeList(bundle.products, docs.filter(d => !isSeedDoc(d)), hidden),
    seeds: mergeList(bundle.seeds, docs.filter(isSeedDoc), hidden),
    gallery: mergeList(bundle.gallery, live.gallery || [], hidden),
    general: isFresh(g) ? { ...bundle.general, ...g, hero: { ...(bundle.general?.hero || {}), ...(g.hero || {}) } } : bundle.general,
    fresh: docs.filter(isFresh),
  }
}
