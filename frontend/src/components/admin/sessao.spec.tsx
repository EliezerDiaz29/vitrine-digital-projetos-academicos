/** Testes do encerramento por inatividade e dos atalhos de teclado do painel. */
import { describe, expect, it } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { AdminLayout } from './AdminLayout'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { renderizar } from '@/test/utils'
import { TOKEN_KEY } from '@/services/api'
import { registrarAtividade } from '@/utils/sessao'

/** Painel protegido com páginas de destino simples. */
const abrir = () =>
  renderizar(
    <ProtectedRoute>
      <AdminLayout />
    </ProtectedRoute>,
    {
      url: '/admin',
      caminho: '/admin',
      autenticado: true,
      outrasRotas: [
        { path: '/admin/trabalhos', element: <p>Página de trabalhos</p> },
        { path: '/admin/login', element: <p>Tela de login</p> },
      ],
    },
  )

/** Espera o painel montar e o foco inicial chegar ao conteúdo (com folga para máquinas carregadas). */
const esperarPainel = async () => {
  await screen.findByRole('button', { name: 'Atalhos de teclado' }, { timeout: 5000 })
  await waitFor(() => expect(document.getElementById('conteudo')).toHaveFocus(), { timeout: 5000 })
}

// Sessão que expira por falta de uso.
describe('Sessão encerrada por inatividade', () => {
  it('não retoma uma sessão parada além do limite', async () => {
    registrarAtividade(Date.now() - 16 * 60_000)
    abrir()
    expect(await screen.findByText('Tela de login')).toBeInTheDocument()
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
  })

  it('avisa antes e permite continuar conectado', async () => {
    registrarAtividade(Date.now() - (15 * 60_000 - 30_000))
    const { usuario } = abrir()
    await usuario.click(await screen.findByRole('button', { name: 'Continuar conectado' }, { timeout: 5000 }))
    await waitFor(() => expect(screen.queryByText('Sua sessão vai terminar')).not.toBeInTheDocument())
    expect(localStorage.getItem(TOKEN_KEY)).toBe('token-valido')
  })

  it('encerra a sessão aberta quando o tempo se esgota', async () => {
    const { router } = abrir()
    await esperarPainel()
    registrarAtividade(Date.now() - 16 * 60_000)
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/login'), { timeout: 3000 })
  })
})

// Navegação sem mouse.
describe('Atalhos de teclado do painel', () => {
  it('Ctrl+2 abre os trabalhos', async () => {
    const { usuario, router } = abrir()
    await esperarPainel()
    await usuario.keyboard('{Control>}2{/Control}')
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/trabalhos'))
  })

  it('Ctrl+I abre o novo trabalho e destaca esse item no menu', async () => {
    const { usuario, router } = renderizar(
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>,
      { url: '/admin', caminho: '/admin/*', autenticado: true },
    )
    await esperarPainel()
    await usuario.keyboard('{Control>}i{/Control}')
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/trabalhos/novo'))
    expect(screen.getByRole('link', { name: 'Novo trabalho' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Trabalhos' })).not.toHaveAttribute('aria-current')
  })

  it('Ctrl+B abre e fecha a gaveta do menu', async () => {
    const { usuario } = abrir()
    await esperarPainel()
    const botao = screen.getByRole('button', { name: 'Abrir menu' })
    await usuario.keyboard('{Control>}b{/Control}')
    expect(await screen.findByRole('complementary', { name: 'Gaveta do menu' })).toBeInTheDocument()
    expect(botao).toHaveAttribute('aria-expanded', 'true')
    // O sumiço da gaveta após a animação é conferido no teste ponta a ponta.
    await usuario.keyboard('{Control>}b{/Control}')
    expect(botao).toHaveAttribute('aria-expanded', 'false')
  })

  it('Ctrl+L alterna o tema', async () => {
    const { usuario } = abrir()
    await esperarPainel()
    await usuario.keyboard('{Control>}l{/Control}')
    expect(document.documentElement).toHaveClass('dark')
  })

  it('teclas sem Ctrl não disparam atalhos', async () => {
    const { usuario, router } = abrir()
    await esperarPainel()
    await usuario.keyboard('2lq')
    expect(router.state.location.pathname).toBe('/admin')
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('Ctrl+/ mostra a lista e Esc fecha', async () => {
    const { usuario } = abrir()
    await esperarPainel()
    await usuario.keyboard('{Control>}/{/Control}')
    expect(await screen.findByRole('dialog', { name: 'Atalhos de teclado' })).toBeInTheDocument()
    await usuario.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('mostra o atalho ao lado dos botões', async () => {
    abrir()
    await esperarPainel()
    expect(screen.getByRole('link', { name: 'Trabalhos' })).toHaveTextContent('Ctrl+2')
    expect(screen.getByRole('button', { name: 'Recolher menu' })).toHaveTextContent('Ctrl+B')
    expect(screen.getByRole('button', { name: 'Atalhos de teclado' })).toHaveTextContent('Ctrl+/')
  })

  it('com o menu recolhido não mostra o Ctrl+B', async () => {
    const { usuario } = abrir()
    await esperarPainel()
    await usuario.click(screen.getByRole('button', { name: 'Recolher menu' }))
    expect(screen.getByRole('button', { name: 'Expandir menu' })).not.toHaveTextContent('Ctrl')
  })

  it('as setas percorrem o menu lateral', async () => {
    const { usuario } = abrir()
    await esperarPainel()
    const painel = screen.getByRole('link', { name: 'Painel' })
    painel.focus()
    await usuario.keyboard('{ArrowDown}')
    expect(screen.getByRole('link', { name: 'Trabalhos' })).toHaveFocus()
  })
})
