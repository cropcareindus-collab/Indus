import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App, { preloadRoute } from './App'

// load the landing page's own chunk first, so React replaces the prerendered shell with the finished page in one commit
const mount = () => createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
Promise.race([preloadRoute(location.pathname), new Promise(r => setTimeout(r, 4000))]).then(mount, mount)
