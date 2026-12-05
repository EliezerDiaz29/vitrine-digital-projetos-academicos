/* oxlint-disable react/only-export-components -- arquivo de rotas, não participa do fast refresh */
import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { Spinner } from '@/components/ui/Spinner'

// Cada página é um chunk separado, baixado apenas quando acessada (RNF09).
const Home = lazy(() => import('@/pages/public/Home'))
const Vitrine = lazy(() => import('@/pages/public/Vitrine'))
const TrabalhoDetalhe = lazy(() => import('@/pages/public/TrabalhoDetalhe'))
const NotFound = lazy(() => import('@/pages/public/NotFound'))

const carregar = (pagina: ReactNode) => <Suspense fallback={<Spinner />}>{pagina}</Suspense>

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: carregar(<Home />) },
      { path: '/vitrine', element: carregar(<Vitrine />) },
      { path: '/trabalhos/:slug', element: carregar(<TrabalhoDetalhe />) },
      { path: '*', element: carregar(<NotFound />) },
    ],
  },
])
