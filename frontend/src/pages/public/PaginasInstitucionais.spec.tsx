/** Testes das páginas institucionais. */
import { describe, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import Contato from './Contato'
import Edicoes from './Edicoes'
import Favoritos from './Favoritos'
import Sobre from './Sobre'
import NotFound from './NotFound'
import { renderizar } from '@/test/utils'
import { API, server } from '@/test/server'
import { FAVORITOS_KEY } from '@/contexts/FavoritesContext'
import { TRABALHOS } from '@/test/fixtures'

// Grupo de casos relacionados.
describe('Contato', () => {
  it('valida os campos e exige o consentimento LGPD antes de enviar', async () => {
    const { usuario } = renderizar(<Contato />)
    await usuario.click(screen.getByRole('button', { name: 'Enviar mensagem' }))
    expect(screen.getByText('Informe seu nome.')).toBeInTheDocument()
    expect(screen.getByText('Informe seu e-mail.')).toBeInTheDocument()
    expect(screen.getByText('Informe o assunto.')).toBeInTheDocument()
    expect(screen.getByText('É necessário concordar com o tratamento dos dados.')).toBeInTheDocument()
  })

  it('envia a mensagem e mostra a confirmação', async () => {
    const { usuario } = renderizar(<Contato />)
    await usuario.type(screen.getByLabelText(/Nome/), 'Maria Visitante')
    await usuario.type(screen.getByLabelText(/E-mail/), 'maria@example.com')
    await usuario.type(screen.getByLabelText(/Assunto/), 'Inscrições')
    await usuario.type(screen.getByLabelText(/Mensagem/), 'Como inscrevo meu projeto na próxima edição?')
    await usuario.click(screen.getByRole('checkbox'))
    await usuario.click(screen.getByRole('button', { name: 'Enviar mensagem' }))
    expect(await screen.findByText('Mensagem enviada!')).toBeInTheDocument()
  })

  it('exibe os erros de validação retornados pela API', async () => {
    server.use(
      http.post(`${API}/public/contatos`, () =>
        HttpResponse.json({ message: 'Verifique os campos informados.', errors: [{ field: 'email', message: 'E-mail recusado pelo servidor.' }] }, { status: 422 }),
      ),
    )
    const { usuario } = renderizar(<Contato />)
    await usuario.type(screen.getByLabelText(/Nome/), 'Maria')
    await usuario.type(screen.getByLabelText(/E-mail/), 'maria@example.com')
    await usuario.type(screen.getByLabelText(/Assunto/), 'Teste')
    await usuario.type(screen.getByLabelText(/Mensagem/), 'Mensagem com mais de dez caracteres.')
    await usuario.click(screen.getByRole('checkbox'))
    await usuario.click(screen.getByRole('button', { name: 'Enviar mensagem' }))
    expect(await screen.findByText('E-mail recusado pelo servidor.')).toBeInTheDocument()
  })
})

// Grupo de casos relacionados.
describe('Edições (RF45-RF47)', () => {
  it('lista as edições, destaca a atual e leva aos trabalhos de cada uma', async () => {
    renderizar(<Edicoes />)
    expect(await screen.findByRole('heading', { name: '3ª Mostra' })).toBeInTheDocument()
    expect(screen.getByText('Edição atual')).toBeInTheDocument()
    const links = screen.getAllByRole('link', { name: /Ver trabalhos desta edição/ })
    expect(links[0]).toHaveAttribute('href', '/vitrine?edicao=mostra-2026')
    expect(links[1]).toHaveAttribute('href', '/vitrine?edicao=mostra-2025')
  })
})

// Grupo de casos relacionados.
describe('Favoritos', () => {
  it('mostra o estado vazio', () => {
    renderizar(<Favoritos />)
    expect(screen.getByText('Você ainda não tem favoritos')).toBeInTheDocument()
  })

  it('lista os favoritos salvos e permite limpar com confirmação', async () => {
    localStorage.setItem(FAVORITOS_KEY, JSON.stringify(TRABALHOS))
    const { usuario } = renderizar(<Favoritos />)
    expect(screen.getByText('2 trabalhos salvos')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Limpar lista' }))
    await usuario.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Limpar lista' }))
    await waitFor(() => expect(screen.getByText('Você ainda não tem favoritos')).toBeInTheDocument())
  })
})

// Grupo de casos relacionados.
describe('Sobre e 404', () => {
  it('apresenta objetivos, perfis e perguntas frequentes expansíveis', async () => {
    const { usuario } = renderizar(<Sobre />)
    expect(screen.getByRole('heading', { name: 'Quem usa a plataforma' })).toBeInTheDocument()
    const pergunta = screen.getByRole('button', { name: 'Como encontro um trabalho específico?' })
    expect(pergunta).toHaveAttribute('aria-expanded', 'false')
    await usuario.click(pergunta)
    expect(pergunta).toHaveAttribute('aria-expanded', 'true')
  })

  it('página 404 oferece caminhos de volta', () => {
    renderizar(<NotFound />)
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Explorar a vitrine/ })).toHaveAttribute('href', '/vitrine')
  })
})
