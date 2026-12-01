// Writes dist/admin/index.html: the app shell for /admin with noindex, nofollow and no SEO tags.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const dist = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist')
let html = readFileSync(resolve(dist, '404.html'), 'utf8')
html = html
  .replace(/<title>[\s\S]*?<\/title>/, '<title>Admin | Indus Crop Care</title>')
  .replace(/\s*<meta name="robots"[^>]*>/g, '')
  .replace(/\s*<link rel="canonical"[^>]*>/g, '')
  .replace(/\s*<meta (?:property|name)="(?:og|twitter):[^"]*"[^>]*>/g, '')
  .replace(/\s*<meta name="description"[^>]*>/g, '')
  .replace(/\s*<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, '')
  .replace(/\s*<link rel="preload"[^>]*>/g, '')
  .replace('</head>', '<meta name="robots" content="noindex, nofollow" />\n</head>')
  .replace(/<div id="root">[\s\S]*<\/div>\s*(?=<\/body>|<script)/, '<div id="root"></div>\n')
mkdirSync(resolve(dist, 'admin'), { recursive: true })
writeFileSync(resolve(dist, 'admin', 'index.html'), html)
console.log('admin-shell: dist/admin/index.html (noindex, nofollow)')
