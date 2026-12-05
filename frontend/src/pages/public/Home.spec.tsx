/** Testes da página inicial. */
import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import Home from './Home'
import { renderizar } from '@/test/utils'
import { API, server } from '@/test/server'

// Conteúdo, cartões interativos, busca e falhas.
describe('Página inicial (RF01-RF07, CA01)', () => {
  it('apresenta o evento, a edição atual e as estatísticas', async () => {
    renderizar(<Home />)
    expect(screen.getByRole('heading', { level: 1, name: /Projetos acadêmicos do Senac Joinville/ })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: /3ª Mostra, 16 a 20 de novembro de 2026/ })).toHaveAttribute('href', '/edicoes')
    expect(screen.getByText('Trabalhos publicados', { selector: 'span.text-sm' })).toBeInTheDocument()
    expect(screen.getByText('Autores participantes')).toBeInTheDocument()
  })

  it('lista as áreas do conhecimento com a quantidade e links filtrados (RF04)', async () => {
    renderizar(<Home />)
    const link = await screen.findByRole('link', { name: /Tecnologia da Informação.*2 trabalhos/s })
    expect(link).toHaveAttribute('href', '/vitrine?area=tecnologia-da-informacao&edicao=mostra-2026')
  })

  it('exibe os destaques (RF06)', async () => {
    renderizar(<Home />)
    expect(await screen.findAllByRole('heading', { name: 'Assistente virtual com IA' })).not.toHaveLength(0)
  })

  it('a busca leva para a vitrine com o termo (RF05)', async () => {
    const { usuario, router } = renderizar(<Home />, { outrasRotas: [{ path: '/vitrine', element: <p>Vitrine</p> }] })
    await usuario.type(screen.getByRole('searchbox', { name: 'Pesquisar trabalhos' }), 'robótica')
    await usuario.click(screen.getByRole('button', { name: 'Pesquisar' }))
    expect(router.state.location.pathname).toBe('/vitrine')
    expect(router.state.location.search).toBe('?q=rob%C3%B3tica')
  })

  it('os cartões de números funcionam como atalhos', async () => {
    renderizar(<Home />)
    expect(await screen.findByRole('link', { name: /Trabalhos publicados/ })).toHaveAttribute('href', '/vitrine')
    expect(screen.getByRole('link', { name: /Nesta edição/ })).toHaveAttribute('href', '/vitrine?edicao=mostra-2026')
  })

  it('o cartão de autores abre a lista e permite escolher mais de um', async () => {
    const { usuario, router } = renderizar(<Home />, { outrasRotas: [{ path: '/vitrine', element: <p>Vitrine</p> }] })
    await usuario.click(await screen.findByRole('button', { name: /Autores participantes/ }))
    await usuario.click(await screen.findByRole('button', { name: /^Ana Clara Martins/ }))
    await usuario.click(screen.getByRole('button', { name: /^Bruno Costa/ }))
    await usuario.click(screen.getByRole('button', { name: 'Ver trabalhos de 2 autores' }))
    expect(router.state.location.search).toBe('?autores=1,2')
  })

  it('o cartão de instituições lista atalhos para a vitrine', async () => {
    const { usuario } = renderizar(<Home />)
    await usuario.click(await screen.findByRole('button', { name: /Instituições/ }))
    expect(await screen.findByRole('link', { name: /Faculdade Senac Joinville/ })).toHaveAttribute('href', '/vitrine?instituicao=1')
  })

  it('mostra mensagem amigável se a API falhar', async () => {
    server.use(http.get(`${API}/public/resumo`, () => HttpResponse.json({ message: 'Erro interno do servidor.' }, { status: 500 })))
    renderizar(<Home />)
    expect(await screen.findByText('Não foi possível carregar a vitrine')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeInTheDocument()
  })
})
