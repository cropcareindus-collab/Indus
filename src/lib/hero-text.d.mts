export const HERO_DEFAULTS: Record<'titleLine1' | 'titleLine2' | 'teluguMotto' | 'primaryCtaText' | 'primaryCtaLink' | 'whatsappCtaText', string>
export function heroText(general: Record<string, any> | null | undefined): {
  line1: string; line2: string; line1a: string; line1b: string; lead: string; accent: string
  motto: string; ctaText: string; ctaLink: string; waText: string
}
