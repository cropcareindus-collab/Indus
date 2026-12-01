import { useEffect } from 'react'

export const SITE_URL = 'https://www.induscropcare.in'
export const SITE_NAME = 'Indus Crop Care'
const DEFAULT_IMAGE = '/og.jpg'

type SeoInput = {
  title: string
  description: string
  path: string
  image?: string
  jsonLd?: object | object[]
  noindex?: boolean
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.setAttribute('content', content)
}

const abs = (u: string) => (/^https?:/.test(u) ? u : SITE_URL + (u.startsWith('/') ? u : '/' + u))

/** Per-page title, description, canonical, Open Graph / Twitter tags and JSON-LD. */
export function useSeo({ title, description, path, image, jsonLd, noindex }: SeoInput) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : ''
  useEffect(() => {
    const full = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`
    document.title = full
    const url = SITE_URL + (path === '/' ? '' : path)
    const img = abs(image || DEFAULT_IMAGE)
    setMeta('name', 'description', description)
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow')
    setMeta('property', 'og:title', full)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:image', img)
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:site_name', SITE_NAME)
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', full)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', img)
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
    link.href = url
    let script: HTMLScriptElement | null = null
    if (ld) {
      script = document.createElement('script')
      script.type = 'application/ld+json'
      script.dataset.page = 'seo'
      script.text = ld
      document.head.appendChild(script)
    }
    return () => { script?.remove() }
  }, [title, description, path, image, ld, noindex])
}

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem', position: i + 1, name: it.name, item: SITE_URL + (it.path === '/' ? '' : it.path),
  })),
})

export const absUrl = abs
