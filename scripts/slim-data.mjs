// Writes slim list JSON (src/data/*-slim.json) so the entry chunk carries only what lists/cards need.
// Full records stay in products.json / seeds.json and are lazy-loaded on detail pages. Runs in prebuild.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pick = (o, keys) => Object.fromEntries(keys.filter(k => o[k] !== undefined).map(k => [k, o[k]]))
const P = ['id', 'name', 'code', 'slug', 'category', 'formulation', 'imageUrl', 'sheetImageUrl', 'isPublished', 'isFeatured', 'sortOrder']
const S = ['id', 'name', 'code', 'slug', 'category', 'categoryTelugu', 'imageUrl', 'sheetImageUrl', 'cropSeason', 'daysToHarvest', 'fruitLength', 'averageWeight', 'isPublished', 'sortOrder']
for (const [file, keys] of [['products', P], ['seeds', S]]) {
  const all = JSON.parse(readFileSync(resolve(root, `src/data/${file}.json`), 'utf8'))
  const slim = all.filter(x => x.isPublished !== false).map(x => pick(x, keys))
  writeFileSync(resolve(root, `src/data/${file}-slim.json`), JSON.stringify(slim))
  console.log(`${file}-slim.json: ${slim.length} items`)
}
