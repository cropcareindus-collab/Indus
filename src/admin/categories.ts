// One canonical category list per form: built-ins first (fixed order), then every other spelling
// found in the data or saved by an admin, de-duplicated case-, space- and hyphen-insensitively.

/** Comparison key: "Bio Stimulants", "biostimulants " and "BIO-STIMULANTS" are the same category. */
export const catKey = (s: unknown) => String(s ?? '').toLowerCase().replace(/[\s\-_]+/g, '')
/** Display form of a typed name: trimmed, inner spaces collapsed. */
export const cleanCat = (s: string) => s.replace(/\s+/g, ' ').trim()

export const PRODUCT_BUILTIN = [
  'Insecticides', 'Herbicides', 'Fungicides', 'Bio Stimulants', 'Biofertilizers',
  'Micronutrients', 'Water-Soluble Fertilizers', 'Organic Fertilizers',
]
export const GALLERY_BUILTIN = ['Field Trials & Crop Health', 'Farmer Interactions', 'Farmer Seminars', 'Distribution Network', 'Corporate Events']

export type CatOption = { value: string; label: string; custom: boolean }

/**
 * @param builtin fixed names, shown first in this order (never deletable)
 * @param custom admin-made names from siteSettings/categories (deletable where the page allows it)
 * @param found spellings already used by saved items (shown, never deletable)
 */
export function buildCats(builtin: string[], custom: string[], found: unknown[]): CatOption[] {
  const seen = new Set<string>()
  const out: CatOption[] = []
  const push = (raw: unknown, isCustom: boolean) => {
    const v = cleanCat(String(raw ?? '')); const k = catKey(v)
    if (!k || seen.has(k)) return
    seen.add(k); out.push({ value: v, label: v, custom: isCustom })
  }
  builtin.forEach(b => push(b, false))
  const head = out.length
  const customKeys = new Set(custom.map(catKey))
  custom.forEach(c => push(c, true))
  found.forEach(f => push(f, false))
  const tail = out.slice(head).sort((a, b) => a.label.localeCompare(b.label))
  // a name an admin created stays deletable even if an item also uses it (the delete check blocks it then)
  tail.forEach(o => { o.custom = customKeys.has(catKey(o.value)) })
  return [...out.slice(0, head), ...tail]
}

/**
 * Options for one item's select. If the item's saved spelling differs from the canonical one only by
 * case/space, the matching option carries the saved spelling as its value, so saving never renames it.
 */
export function optionsFor(opts: CatOption[], current: unknown): CatOption[] {
  const cur = String(current ?? '')
  if (!cur.trim()) return opts
  const k = catKey(cur)
  const hit = opts.find(o => catKey(o.value) === k)
  if (!hit) return [...opts, { value: cur, label: cleanCat(cur), custom: false }]
  return hit.value === cur ? opts : opts.map(o => o === hit ? { ...o, value: cur } : o)
}

/** Error text for a proposed new name, or '' when it can be added. */
export function newCatProblem(name: string, opts: CatOption[]): string {
  const v = cleanCat(name)
  if (!v) return 'Type a category name first.'
  if (v.length < 2) return 'Category name is too short.'
  if (v.length > 60) return 'Keep the category name under 60 characters.'
  const dup = opts.find(o => catKey(o.value) === catKey(v))
  if (dup) return `"${dup.label}" already exists. Pick it from the list.`
  return ''
}
