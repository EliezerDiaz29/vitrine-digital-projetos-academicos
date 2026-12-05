/** Testes da vitrine de trabalhos. */
import { describe, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import Vitrine from './Vitrine'
import { renderizar } from '@/test/utils'

// Abre a página na URL informada.
const abrir = (url = '/vitrine') => renderizar(<Vitrine />, { url, caminho: '/vitrine' })

// Listagem, filtros, pesquisa e limpeza.
describe('Vitrine de trabalhos (RF08-RF18, CA02-CA05)', () => {
  it('lista os trabalhos publicados em cards com a quantidade encontrada', async () => {
    abrir()
    expect(await screen.findByText('2 trabalhos encontrados')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(2)
  })

  it('exibe abas por área com a contagem e filtra ao clicar (CA03)', async () => {
    const { usuario, router } = abrir()
    const abas = await screen.findByRole('tablist', { name: 'Áreas do conhecimento' })
    const aba = await within(abas).findByRole('tab', { name: /Gestão e Negócios/ })
    expect(aba).toHaveTextContent('1')
    await usuario.click(aba)
    await waitFor(() => expect(router.state.location.search).toContain('area=gestao-e-negocios'))
    expect(await screen.findByText('1 trabalho encontrado')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Gestão de estoque para restaurantes' })).toBeInTheDocument()
  })

  it('pesquisa enquanto digita e sincroniza com a URL (CA04)', async () => {
    const { usuario, router } = abrir()
    await screen.findByText('2 trabalhos encontrados')
    await usuario.type(screen.getByRole('searchbox', { name: 'Pesquisar trabalhos' }), 'assistente')
    await waitFor(() => expect(router.state.location.search).toContain('q=assistente'))
    expect(await screen.findByText('1 trabalho encontrado')).toBeInTheDocument()
  })

  it('informa quando nada é encontrado e permite limpar os filtros (RF17, RF18)', async () => {
    const { usuario, router } = abrir('/vitrine?q=inexistente')
    expect(await screen.findByText('Nenhum trabalho encontrado')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Limpar filtros e ver todos' }))
    await waitFor(() => expect(router.state.location.search).toBe(''))
    expect(await screen.findByText('2 trabalhos encontrados')).toBeInTheDocument()
  })

  it('mostra os filtros aplicados como chips removíveis', async () => {
    const { usuario } = abrir('/vitrine?autor=ana&ano=2026')
    expect(await screen.findByRole('button', { name: 'Remover filtro Autor: ana' })).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Remover filtro Ano: 2026' }))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Remover filtro Ano: 2026' })).not.toBeInTheDocument())
  })

  it('identifica visualmente a edição selecionada (RF45, RF47)', async () => {
    abrir('/vitrine?edicao=mostra-2026')
    expect(await screen.findByText(/3ª Mostra \(edição atual\)/)).toBeInTheDocument()
  })

  it('busca sozinho enquanto se digita nos filtros avançados', async () => {
    const { usuario, router } = abrir()
    await usuario.click(screen.getByRole('button', { name: 'Filtros' }))
    await usuario.type(screen.getByLabelText('Palavra-chave'), 'iot')
    await waitFor(() => expect(router.state.location.search).toContain('palavra=iot'))
  })

  it('permite pesquisar por mais de um autor', async () => {
    const { usuario, router } = abrir()
    await usuario.click(screen.getByRole('button', { name: 'Filtros' }))
    await usuario.type(screen.getByLabelText('Autor'), 'ana')
    await usuario.click(await screen.findByRole('button', { name: /Ana Clara Martins/ }))
    await usuario.click(screen.getByLabelText('Autor'))
    await usuario.click(await screen.findByRole('button', { name: /^Bruno Costa/ }))
    await waitFor(() => expect(new URLSearchParams(router.state.location.search).get('autores')).toBe('1,2'))
    expect(screen.getByRole('button', { name: 'Remover filtro Autor: Bruno Costa' })).toBeInTheDocument()
  })

  it('o botão limpar filtros zera a pesquisa', async () => {
    const { usuario, router } = abrir('/vitrine?autores=1&ano=2026')
    await usuario.click(await screen.findByRole('button', { name: 'Limpar filtros' }))
    await waitFor(() => expect(router.state.location.search).toBe(''))
    expect(screen.getByRole('button', { name: 'Limpar filtros' })).toBeDisabled()
  })

  it('abre o painel de filtros avançados', async () => {
    const { usuario } = abrir()
    await usuario.click(screen.getByRole('button', { name: 'Filtros' }))
    expect(screen.getByLabelText('Instituição')).toBeInTheDocument()
    expect(screen.getByLabelText('Palavra-chave')).toBeInTheDocument()
  })
})
