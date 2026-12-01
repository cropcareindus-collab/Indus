import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './pages/Home'

const Products = lazy(() => import('./pages/Products'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const Seeds = lazy(() => import('./pages/Seeds'))
const SeedDetail = lazy(() => import('./pages/SeedDetail'))
const About = lazy(() => import('./pages/About'))
const Gallery = lazy(() => import('./pages/Gallery'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))
const Admin = lazy(() => import('./admin/AdminApp'))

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
