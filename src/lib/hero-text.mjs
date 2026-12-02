// Home hero copy from site settings (admin > Settings > Home hero text), with the v2 text as fallback.
// Shared by the React hero (runtime, after the live Firestore merge) and scripts/prerender.mjs (HTML-first shell).
export const HERO_DEFAULTS = {
  titleLine1: 'Advancing Crop Health.',
  titleLine2: 'Growing Tomorrow.',
  teluguMotto: 'రైతన్నకు భరోసా.. ఇండస్ ఉత్పాదనలు',
  primaryCtaText: 'Explore products',
  primaryCtaLink: '/products',
  whatsappCtaText: 'WhatsApp',
}
const clean = (v, max = 80) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')
const safeLink = v => { const s = clean(v, 300); return /^\/(?!\/)/.test(s) || /^https:\/\//.test(s) ? s : '' }

/** general = site settings "general" doc. Line 1 = first word on its own row + the rest; line 2 = lead + gold last word. */
export function heroText(general) {
  const h = (general && general.hero) || {}
  const l1 = clean(h.titleLine1) || HERO_DEFAULTS.titleLine1
  const l2 = clean(h.titleLine2) || HERO_DEFAULTS.titleLine2
  const w1 = l1.split(' '), w2 = l2.split(' ')
  return {
    line1: l1, line2: l2,
    line1a: w1.length > 1 ? w1[0] : l1, line1b: w1.length > 1 ? w1.slice(1).join(' ') : '',
    lead: w2.slice(0, -1).join(' '), accent: w2[w2.length - 1],
    motto: clean(h.teluguMotto, 120) || clean(general && general.teluguTagline, 120) || HERO_DEFAULTS.teluguMotto,
    ctaText: clean(h.primaryCtaText, 40) || HERO_DEFAULTS.primaryCtaText,
    ctaLink: safeLink(h.primaryCtaLink) || HERO_DEFAULTS.primaryCtaLink,
    waText: clean(h.whatsappCtaText, 30) || HERO_DEFAULTS.whatsappCtaText,
  }
}
