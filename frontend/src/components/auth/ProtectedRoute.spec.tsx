/** Testes da proteção de rotas. */
import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { ProtectedRoute } from './ProtectedRoute'
import { renderizar } from '@/test/utils'

// Rota de destino usada nos redirecionamentos.
const rotas = [{ path: '/admin/login', element: <p>Tela de login</p> }]

// Acesso sem sessão, com sessão e por perfil.
describe('ProtectedRoute (RF31 / CA07)', () => {
  it('redireciona para o login quando não há sessão', async () => {
    const { router } = renderizar(
      <ProtectedRoute>
        <p>Área secreta</p>
      </ProtectedRoute>,
      { url: '/admin/trabalhos', caminho: '/admin/trabalhos', outrasRotas: rotas },
    )
    expect(await screen.findByText('Tela de login')).toBeInTheDocument()
    expect(screen.queryByText('Área secreta')).not.toBeInTheDocument()
    expect(router.state.location.state).toEqual({ de: '/admin/trabalhos' })
  })

  it('renderiza o conteúdo para usuário autenticado', async () => {
    renderizar(
      <ProtectedRoute>
        <p>Área secreta</p>
      </ProtectedRoute>,
      { url: '/admin', caminho: '/admin', autenticado: true, outrasRotas: rotas },
    )
    expect(screen.getByText('Verificando sessão…')).toBeInTheDocument()
    expect(await screen.findByText('Área secreta')).toBeInTheDocument()
  })

  it('bloqueia quando o perfil não tem permissão', async () => {
    renderizar(
      <ProtectedRoute papeis={['editor']}>
        <p>Só editores</p>
      </ProtectedRoute>,
      { url: '/x', caminho: '/x', autenticado: true },
    )
    expect(await screen.findByText('Acesso restrito')).toBeInTheDocument()
    expect(screen.queryByText('Só editores')).not.toBeInTheDocument()
  })
})
