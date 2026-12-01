type Rec = { name: string; code: string; slug: string; category: string; categoryTelugu?: string; formulation?: string; shortDescription?: string; description?: string; specifications?: unknown; [k: string]: unknown }
type Crumb = { name: string; path: string }
export const SITE: string
export const SITE_NAME: string
export const WA_NUMBER: string
export const LOGO: string
export const STATES: string[]
export function abs(u: string): string
export function pageUrl(path: string): string
export function groupOf(c: string): string
export function kindOf(c: string): string
export function productTitle(p: Rec): string
export function productDescription(p: Rec): string
export function productAlt(p: Rec): string
export function seedTitle(s: Rec): string
export function seedDescription(s: Rec): string
export function seedAlt(s: Rec): string
export const PAGES: Record<string, { title: string; description: string; alt: string }>
export const PAGE_OG: Record<string, string>
export function ogFor(key: string): string
export const ORG_ID: string
export function siteGraph(): object
export function breadcrumbLd(items: Crumb[]): object
export function productLd(p: Rec, images: string[]): object
export function seedLd(s: Rec, images: string[]): object
export function itemListLd(name: string, items: Crumb[]): object
export function ldJson(obj: unknown): string
export function waEnquiry(text: string, path?: string): string
export function waShare(text: string, path: string): string
