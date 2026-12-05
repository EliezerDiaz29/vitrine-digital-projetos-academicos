/* oxlint-disable react/only-export-components -- arquivo de rotas, não participa do fast refresh */
import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { Spinner } from '@/components/ui/Spinner'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { AdminLayout } from '@/components/admin/AdminLayout'

// Cada página é um chunk separado, baixado apenas quando acessada (RNF09).
const Home = lazy(() => import('@/pages/public/Home'))
const Vitrine = lazy(() => import('@/pages/public/Vitrine'))
const TrabalhoDetalhe = lazy(() => import('@/pages/public/TrabalhoDetalhe'))
const Sobre = lazy(() => import('@/pages/public/Sobre'))
const Edicoes = lazy(() => import('@/pages/public/Edicoes'))
const Contato = lazy(() => import('@/pages/public/Contato'))
const Favoritos = lazy(() => import('@/pages/public/Favoritos'))
const Login = lazy(() => import('@/pages/admin/Login'))
const Dashboard = lazy(() => import('@/pages/admin/Dashboard'))
const TrabalhosAdmin = lazy(() => import('@/pages/admin/TrabalhosAdmin'))
const TrabalhoForm = lazy(() => import('@/pages/admin/TrabalhoForm'))
const Areas = lazy(() => import('@/pages/admin/Areas'))
const EdicoesAdmin = lazy(() => import('@/pages/admin/EdicoesAdmin'))
const Instituicoes = lazy(() => import('@/pages/admin/Instituicoes'))
const Cursos = lazy(() => import('@/pages/admin/Cursos'))
const Autores = lazy(() => import('@/pages/admin/Autores'))
const Orientadores = lazy(() => import('@/pages/admin/Orientadores'))
const PalavrasChave = lazy(() => import('@/pages/admin/PalavrasChave'))
const Usuarios = lazy(() => import('@/pages/admin/Usuarios'))
const Mensagens = lazy(() => import('@/pages/admin/Mensagens'))
const Perfil = lazy(() => import('@/pages/admin/Perfil'))
const NotFound = lazy(() => import('@/pages/public/NotFound'))

const carregar = (pagina: ReactNode) => <Suspense fallback={<Spinner />}>{pagina}</Suspense>

// O login fica fora dos layouts; o painel exige sessão; o restante é público.
export const router = createBrowserRouter([
  { path: '/admin/login', element: carregar(<Login />) },
  {
    path: '/admin',
    element: <ProtectedRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: carregar(<Dashboard />) },
          { path: 'trabalhos', element: carregar(<TrabalhosAdmin />) },
          { path: 'trabalhos/novo', element: carregar(<TrabalhoForm />) },
          { path: 'trabalhos/:id/editar', element: carregar(<TrabalhoForm />) },
          { path: 'autores', element: carregar(<Autores />) },
          { path: 'orientadores', element: carregar(<Orientadores />) },
          { path: 'palavras-chave', element: carregar(<PalavrasChave />) },
          { path: 'perfil', element: carregar(<Perfil />) },
          { path: '*', element: carregar(<NotFound />) },
          {
            // Cadastros exclusivos do administrador (RF36, RF37, RF42).
            element: <ProtectedRoute papeis={['admin']} />,
            children: [
              { path: 'areas', element: carregar(<Areas />) },
              { path: 'edicoes', element: carregar(<EdicoesAdmin />) },
              { path: 'instituicoes', element: carregar(<Instituicoes />) },
              { path: 'cursos', element: carregar(<Cursos />) },
              { path: 'usuarios', element: carregar(<Usuarios />) },
              { path: 'mensagens', element: carregar(<Mensagens />) },
            ],
          },
        ],
      },
    ],
  },
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: carregar(<Home />) },
      { path: '/vitrine', element: carregar(<Vitrine />) },
      { path: '/trabalhos/:slug', element: carregar(<TrabalhoDetalhe />) },
      { path: '/sobre', element: carregar(<Sobre />) },
      { path: '/edicoes', element: carregar(<Edicoes />) },
      { path: '/contato', element: carregar(<Contato />) },
      { path: '/favoritos', element: carregar(<Favoritos />) },
      { path: '*', element: carregar(<NotFound />) },
    ],
  },
])
