import { lazy, Suspense, type ComponentType } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './pages/Home'

/** React.lazy that can be loaded before the first render: main.tsx preloads the landing route's page, so the
 * prerendered HTML shell stays on screen until the real page commits (no blank Suspense fallback in between). */
function page<P extends object>(load: () => Promise<{ default: ComponentType<P> }>) {
  let Loaded: ComponentType<P> | null = null
  const preload = () => load().then(m => { Loaded = m.default })
  const Lazy = lazy(load)
  const C = (props: P) => (Loaded ? <Loaded {...props} /> : <Lazy {...props} />)
  return Object.assign(C, { preload })
}

const Products = page(() => import('./pages/Products'))
const ProductDetail = page(() => import('./pages/ProductDetail'))
const Seeds = page(() => import('./pages/Seeds'))
const SeedDetail = page(() => import('./pages/SeedDetail'))
const About = page(() => import('./pages/About'))
const Gallery = page(() => import('./pages/Gallery'))
const Contact = page(() => import('./pages/Contact'))
const NotFound = page(() => import('./pages/NotFound'))
const Admin = lazy(() => import('./admin/AdminApp'))

/** Page module for a pathname (first visit only); resolves when it is ready to render without suspending. */
export function preloadRoute(path: string): Promise<unknown> {
  const p = path.replace(/\/+$/, '') || '/'
  const pick = p === '/' || p.startsWith('/admin') ? null
    : p === '/products' ? Products : p.startsWith('/products/') ? ProductDetail
    : p === '/seeds' ? Seeds : p.startsWith('/seeds/') ? SeedDetail
    : p === '/about' ? About : p === '/gallery' ? Gallery : p === '/contact' ? Contact : NotFound
  return pick ? pick.preload().catch(() => {}) : Promise.resolve()
}

const S = (el: React.ReactNode) => <Suspense fallback={<div className="min-h-screen" />}>{el}</Suspense>

const router = createBrowserRouter([
  { path: '/admin/*', element: S(<Admin />) },
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/products', element: S(<Products />) },
      { path: '/products/:slug', element: S(<ProductDetail />) },
      { path: '/seeds', element: S(<Seeds />) },
      { path: '/seeds/:slug', element: S(<SeedDetail />) },
      { path: '/about', element: S(<About />) },
      { path: '/gallery', element: S(<Gallery />) },
      { path: '/contact', element: S(<Contact />) },
      { path: '*', element: S(<NotFound />) },
    ],
  },
])

export default function App() { return <RouterProvider router={router} /> }
