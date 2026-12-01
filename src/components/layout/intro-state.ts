/** Tiny shared flag so the hero knows when the intro has finished (or was skipped). */
let done = false
const subs = new Set<() => void>()
export const introDone = () => done
export function markIntroDone() {
  if (done) return
  done = true
  subs.forEach(f => f())
  subs.clear()
}
export function onIntroDone(f: () => void) {
  if (done) { f(); return () => {} }
  subs.add(f)
  return () => { subs.delete(f) }
}
export const NAV = [
  { to: '/', label: 'Home', note: 'Rakshana to Panta', icon: 'home' },
  { to: '/products', label: 'Products', note: '133 crop solutions', icon: 'drop' },
  { to: '/seeds', label: 'Seeds', note: 'INDAS F1 hybrids', icon: 'seed' },
  { to: '/about', label: 'About', note: 'Since 2009', icon: 'leaf' },
  { to: '/gallery', label: 'Gallery', note: 'Fields, farmers, events', icon: 'photo' },
  { to: '/contact', label: 'Contact', note: 'Offices and map', icon: 'pin' },
] as const
export const PHONE_TEL = 'tel:04024110478'
export const CARE_TEL = 'tel:+918886069143'

/** Fired when the intro's portal starts opening (the hero camera settles in sync). Also fired by markIntroDone. */
let portal = false
const psubs = new Set<() => void>()
export const introPortal = () => portal || done
export function markIntroPortal() {
  if (portal) return
  portal = true
  psubs.forEach(f => f())
  psubs.clear()
}
export function onIntroPortal(f: () => void) {
  if (portal || done) { f(); return () => {} }
  psubs.add(f)
  const off = onIntroDone(f)
  return () => { psubs.delete(f); off() }
}
