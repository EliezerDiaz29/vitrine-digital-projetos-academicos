/** Componente raiz: provedores globais, rotas e notificações. */
import { RouterProvider } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ThemeProvider, useTheme } from '@/contexts/ThemeContext'
import { FavoritesProvider } from '@/contexts/FavoritesContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { router } from '@/routes'

// Avisos flutuantes no mesmo tema da página.
function Notificacoes() {
  const { tema } = useTheme()
  return <Toaster theme={tema === 'escuro' ? 'dark' : 'light'} position="top-right" richColors closeButton />
}

// A ordem dos provedores permite que autenticação e favoritos usem o tema.
export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FavoritesProvider>
          <RouterProvider router={router} />
          <Notificacoes />
        </FavoritesProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
