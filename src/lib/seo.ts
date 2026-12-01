import { useEffect } from 'react'
import { PAGES, PAGE_OG, ogFor, SITE, SITE_NAME as NAME, breadcrumbLd as crumbLd, abs, ldJson } from './seo-meta.mjs'

export const SITE_URL = SITE
export const SITE_NAME = NAME
const DEFAULT_IMAGE = '/og/home.jpg'

type SeoInput = {
  title: string
  description: string
  path: string
  image?: string
  imageAlt?: string
  type?: 'website' | 'product'
  jsonLd?: object | object[]
  noindex?: boolean
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.setAttribute('content', content)
}

/**
 * Per-page title, description, canonical, Open Graph / Twitter tags and JSON-LD.
 * Main pages take their copy from seo-meta.mjs (PAGES), the same source the build-time prerender uses,
 * so the raw HTML crawlers read and the tags after React mounts never disagree.
 */
export function useSeo(input: SeoInput) {
  const preset = PAGES[input.path]
  const title = preset?.title ?? input.title
  const description = preset?.description ?? input.description
  const image = preset ? ogFor(PAGE_OG[input.path]) : input.image
  const imageAlt = preset?.alt ?? input.imageAlt ?? title
  const { path, noindex, type = 'website' } = input
  const ld = input.jsonLd ? (Array.isArray(input.jsonLd) ? input.jsonLd : [input.jsonLd]).map(o => ldJson(o)) : []
  const ldKey = ld.join('\n')
  useEffect(() => {
    const full = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`
    document.title = full
    const url = SITE_URL + (path === '/' ? '/' : path)
    const img = abs(image || DEFAULT_IMAGE)
    setMeta('name', 'description', description)
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large')
    setMeta('property', 'og:title', full)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:image', img)
    setMeta('property', 'og:image:secure_url', img)
    setMeta('property', 'og:image:alt', imageAlt)
    setMeta('property', 'og:type', type)
    setMeta('property', 'og:site_name', SITE_NAME)
    setMeta('property', 'og:locale', 'en_IN')
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', full)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', img)
    setMeta('name', 'twitter:image:alt', imageAlt)
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
    link.href = url
    // page-level JSON-LD: the prerendered copy (same builders) is replaced, never duplicated
    document.head.querySelectorAll('script[data-page="seo"]').forEach(s => s.remove())
    const added = ldKey ? ldKey.split('\n').map(text => {
      const s = document.createElement('script')
      s.type = 'application/ld+json'
      s.dataset.page = 'seo'
      s.text = text
      document.head.appendChild(s)
      return s
    }) : []
    return () => { added.forEach(s => s.remove()) }
  }, [title, description, path, image, imageAlt, type, ldKey, noindex])
}

export const breadcrumbLd = (items: { name: string; path: string }[]) => crumbLd(items)

export const absUrl = abs
