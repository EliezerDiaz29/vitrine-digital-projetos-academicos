/** Utilitários de renderização para os testes. */
import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { FavoritesProvider } from '@/contexts/FavoritesContext'
import { TOKEN_KEY } from '@/services/api'

// Opções de cada renderização.
interface Opcoes {
  /** URL inicial (ex.: "/vitrine?q=ia"). */
  url?: string
  /** Padrão de rota do elemento (ex.: "/trabalhos/:slug"). */
  caminho?: string
  /** Simula um usuário logado (token aceito pelo MSW). */
  autenticado?: boolean
  /** Rotas adicionais para testar navegação. */
  outrasRotas?: { path: string; element: ReactElement }[]
}

/** Renderiza um componente com todos os providers da aplicação e um roteador em memória. */
export function renderizar(ui: ReactElement, { url = '/', caminho = '*', autenticado = false, outrasRotas = [] }: Opcoes = {}) {
  if (autenticado) localStorage.setItem(TOKEN_KEY, 'token-valido')
  const router = createMemoryRouter([{ path: caminho, element: ui }, ...outrasRotas], { initialEntries: [url] })
  const usuario = userEvent.setup()
  const resultado = render(
    <ThemeProvider>
      <AuthProvider>
        <FavoritesProvider>
          <RouterProvider router={router} />
        </FavoritesProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
  return { ...resultado, router, usuario }
}
