/** Testes da página de detalhes. */
import { describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import TrabalhoDetalhe from './TrabalhoDetalhe'
import { renderizar } from '@/test/utils'
import { FAVORITOS_KEY } from '@/contexts/FavoritesContext'

const abrir = (slug = 'assistente-virtual') => renderizar(<TrabalhoDetalhe />, { url: `/trabalhos/${slug}`, caminho: '/trabalhos/:slug' })

// Grupo de casos relacionados.
describe('Detalhes do trabalho (RF19-RF30, CA06)', () => {
  it('exibe todas as informações cadastradas', async () => {
    abrir()
    expect(await screen.findByRole('heading', { level: 1, name: 'Assistente virtual com IA' })).toBeInTheDocument()

    const autores = screen.getByRole('heading', { name: /Autores \(2\)/ }).closest('div')!
    expect(within(autores).getByText('Ana Clara Martins')).toBeInTheDocument()

    expect(screen.getByText('Prof. Dr. Ricardo Albuquerque')).toBeInTheDocument()
    expect(screen.getByText('Responsável')).toBeInTheDocument()
    expect(screen.getByText('Colaborador')).toBeInTheDocument()
    expect(screen.getByText('Joinville - SC')).toBeInTheDocument()
    expect(screen.getAllByText('Inteligência Artificial').length).toBeGreaterThan(0)
    expect(screen.getByText('Chatbot acadêmico que responde dúvidas.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '#chatbot' })).toHaveAttribute('href', '/vitrine?palavra=chatbot')
    expect(screen.getByRole('button', { name: 'Ampliar: Tela do chatbot' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Reproduzir vídeo/ })).toBeInTheDocument()
    expect(screen.getByText('Pôster do trabalho')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Código-fonte/ })).toHaveAttribute('href', 'https://github.com/topics/chatbot')
  })

  it('oferece trilha de navegação, QR Code e trabalhos relacionados', async () => {
    abrir()
    await screen.findByRole('heading', { level: 1 })
    expect(screen.getByRole('navigation', { name: 'Trilha de navegação' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'QR Code do trabalho' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Gestão de estoque para restaurantes' })).toBeInTheDocument()
  })

  it('permite favoritar o trabalho', async () => {
    const { usuario } = abrir()
    await usuario.click(await screen.findByRole('button', { name: 'Favoritar' }))
    expect(screen.getByRole('button', { name: 'Favoritado' })).toHaveAttribute('aria-pressed', 'true')
    expect(JSON.parse(localStorage.getItem(FAVORITOS_KEY)!)[0].slug).toBe('assistente-virtual')
  })

  it('mostra "não encontrado" para trabalhos inexistentes ou não publicados', async () => {
    abrir('rascunho-oculto')
    expect(await screen.findByText('Trabalho não encontrado')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar para a vitrine' })).toHaveAttribute('href', '/vitrine')
  })
})
