import { RouterProvider } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ThemeProvider, useTheme } from '@/contexts/ThemeContext'
import { FavoritesProvider } from '@/contexts/FavoritesContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { router } from '@/routes'

function Notificacoes() {
  const { tema } = useTheme()
  return <Toaster theme={tema === 'escuro' ? 'dark' : 'light'} position="top-right" richColors closeButton />
}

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
