import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App, { preloadRoute } from './App'

// HTML-first: the prerendered shell (hero photo + title) paints before React takes over. React mounts once the landing
// page's own chunk is loaded (one commit, no blank Suspense fallback) and the shell's hero photo has painted; 3 s cap.
const shellImg = document.querySelector<HTMLImageElement>('#root .pr-bg img')
const loaded = (img: HTMLImageElement) => img.complete ? Promise.resolve() : new Promise<void>(r => { img.addEventListener('load', () => r(), { once: true }); img.addEventListener('error', () => r(), { once: true }) })
const nextPaint = () => new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0))))
// resolve once the browser has reported the shell photo as painted (LCP entry), else after two frames / 1.2 s
const reported = (img: HTMLImageElement) => new Promise<void>(r => {
  if (typeof PerformanceObserver === 'undefined' || !PerformanceObserver.supportedEntryTypes?.includes('largest-contentful-paint')) { nextPaint().then(r); return }
  const po = new PerformanceObserver(l => { if (l.getEntries().some(e => (e as PerformanceEntry & { element?: Element }).element === img)) { po.disconnect(); r() } })
  po.observe({ type: 'largest-contentful-paint', buffered: true })
  setTimeout(() => { po.disconnect(); r() }, 1200)
})
const shellPainted = shellImg ? loaded(shellImg).then(() => reported(shellImg)) : Promise.resolve()
const mount = () => createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
Promise.race([Promise.all([preloadRoute(location.pathname), shellPainted]), new Promise(r => setTimeout(r, 3000))]).then(mount, mount)
