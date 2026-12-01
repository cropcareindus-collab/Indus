type Doc = { id: string; [k: string]: any }
export const BASELINE: string
export const PROD_PROJECT: string
export const SEED_GROUP: string
export function fsBase(project: string, emulatorHost?: string | null): string
export function decodeFields(f: Record<string, unknown>): Record<string, any>
export function decodeDoc(d: { name: string; fields?: Record<string, unknown> }): Doc
export function isFresh(d: unknown): boolean
export function isSeedDoc(d: Doc): boolean
export function publishedQuery(collectionId: string): unknown
export function mergeLive(
  bundle: { products: Doc[]; seeds: Doc[]; gallery: Doc[]; general: Record<string, any> },
  live: { products?: Doc[]; gallery?: Doc[]; settings?: { general?: Doc; catalogVisibility?: Doc } },
): { products: Doc[]; seeds: Doc[]; gallery: Doc[]; general: Record<string, any>; fresh: Doc[] }
