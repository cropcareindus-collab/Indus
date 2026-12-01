// Writes slim list JSON (src/data/*-slim.json) so the entry chunk carries only what lists/cards need.
// Full records stay in products.json / seeds.json and are lazy-loaded on detail pages. Runs in prebuild.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pick = (o, keys) => Object.fromEntries(keys.filter(k => o[k] !== undefined).map(k => [k, o[k]]))
const SKIP = /^(product name|primary category|application sector|manufacturer|technical composition|brand)$/i
const P = ['id', 'name', 'code', 'slug', 'category', 'formulation', 'imageUrl', 'sheetImageUrl', 'isPublished', 'isFeatured', 'sortOrder']
const S = ['id', 'name', 'code', 'slug', 'category', 'categoryTelugu', 'imageUrl', 'sheetImageUrl', 'cropSeason', 'daysToHarvest', 'fruitLength', 'averageWeight', 'shortDescription', 'isPublished', 'sortOrder']
for (const [file, keys] of [['products', P], ['seeds', S]]) {
  const all = JSON.parse(readFileSync(resolve(root, `src/data/${file}.json`), 'utf8'))
  const slim = all.filter(x => x.isPublished !== false).map(x => {
    const o = pick(x, keys)
    // product hero needs its intro line + up to 5 key-spec chips at first paint, or the hero text jumps when the full record lands (CLS)
    if (file === 'products') {
      if (x.shortDescription) o.shortDescription = x.shortDescription
      const chips = (x.specifications ?? []).filter(sp => sp.value && !/catalogue reference/i.test(sp.label) && !SKIP.test(sp.label.trim()) && sp.value.length <= 42).slice(0, 5)
      if (chips.length) o.specifications = chips.map(({ label, value }) => ({ label, value }))
    }
    return o
  })
  writeFileSync(resolve(root, `src/data/${file}-slim.json`), JSON.stringify(slim))
  console.log(`${file}-slim.json: ${slim.length} items`)
}
