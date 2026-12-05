/** Testes do menu de navegação. */
import { describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import { Navbar } from './Navbar'
import { renderizar } from '@/test/utils'
import { FAVORITOS_KEY } from '@/contexts/FavoritesContext'
import { TRABALHOS } from '@/test/fixtures'

// Links, favoritos, menu do celular e acessibilidade.
describe('Navbar (RF07)', () => {
  it('exibe os links principais e marca a página atual', () => {
    renderizar(<Navbar />, { url: '/vitrine' })
    const menu = screen.getByRole('navigation', { name: 'Menu principal' })
    for (const rotulo of ['Início', 'Vitrine', 'Edições', 'Sobre', 'Contato']) {
      expect(within(menu).getByRole('link', { name: rotulo })).toBeInTheDocument()
    }
    expect(within(menu).getByRole('link', { name: 'Vitrine' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: /Área restrita/ })).toHaveAttribute('href', '/admin')
  })

  it('mostra a quantidade de favoritos', () => {
    localStorage.setItem(FAVORITOS_KEY, JSON.stringify(TRABALHOS))
    renderizar(<Navbar />)
    expect(screen.getByRole('link', { name: 'Favoritos (2)' })).toBeInTheDocument()
  })

  it('abre e fecha o menu mobile', async () => {
    const { usuario } = renderizar(<Navbar />)
    const botao = screen.getByRole('button', { name: 'Abrir menu' })
    await usuario.click(botao)
    expect(screen.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute('aria-expanded', 'true')
    expect(document.getElementById('menu-mobile')).toBeInTheDocument()
  })

  it('oferece atalho "pular para o conteúdo" (acessibilidade)', () => {
    renderizar(<Navbar />)
    expect(screen.getByRole('link', { name: 'Pular para o conteúdo' })).toHaveAttribute('href', '#conteudo')
  })
})
