import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App, { preloadRoute } from './App'

// HTML-first: the prerendered shell (hero photo + title) paints before React takes over. React mounts once the landing
// page's own chunk is loaded (one commit, no blank Suspense fallback) and the shell's hero photo has painted; 3 s cap.
const shellImg = document.querySelector<HTMLImageElement>('#root .pr-bg img')
const loaded = (img: HTMLImageElement) => img.complete ? Promise.resolve() : new Promise<void>(r => { img.addEventListener('load', () => r(), { once: true }); img.addEventListener('error', () => r(), { once: true }) })
const nextPaint = () => new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0))))
const shellPainted = shellImg ? loaded(shellImg).then(() => shellImg.decode().catch(() => {})).then(nextPaint) : Promise.resolve()
const mount = () => createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
Promise.race([Promise.all([preloadRoute(location.pathname), shellPainted]), new Promise(r => setTimeout(r, 3000))]).then(mount, mount)
