/** Testes das páginas administrativas. */
import { describe, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import Login from './Login'
import Dashboard from './Dashboard'
import TrabalhosAdmin from './TrabalhosAdmin'
import TrabalhoForm from './TrabalhoForm'
import Autores from './Autores'
import Mensagens from './Mensagens'
import Perfil from './Perfil'
import { renderizar } from '@/test/utils'
import { API, server } from '@/test/server'
import { EDITOR } from '@/test/fixtures'
import { TOKEN_KEY } from '@/services/api'

// Grupo de casos relacionados.
describe('Login (RF31)', () => {
  it('valida campos obrigatórios', async () => {
    const { usuario } = renderizar(<Login />, { url: '/admin/login', caminho: '/admin/login' })
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(screen.getByText('Informe o e-mail.')).toBeInTheDocument()
    expect(screen.getByText('Informe a senha.')).toBeInTheDocument()
  })

  it('mostra erro com credenciais inválidas', async () => {
    const { usuario } = renderizar(<Login />, { url: '/admin/login', caminho: '/admin/login' })
    await usuario.type(screen.getByLabelText('E-mail'), 'admin@senac.br')
    await usuario.type(screen.getByLabelText('Senha'), 'errada')
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('E-mail ou senha inválidos.')).toBeInTheDocument()
  })

  it('entra, salva o token e redireciona para a página de origem', async () => {
    const { usuario, router } = renderizar(<Login />, {
      url: '/admin/login',
      caminho: '/admin/login',
      outrasRotas: [{ path: '/admin', element: <p>Painel</p> }],
    })
    await usuario.type(screen.getByLabelText('E-mail'), 'admin@senac.br')
    await usuario.type(screen.getByLabelText('Senha'), 'Admin@123')
    await usuario.click(screen.getByRole('button', { name: 'Mostrar senha' }))
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'text')
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin'))
    expect(localStorage.getItem(TOKEN_KEY)).toBe('token-valido')
  })
})

// Grupo de casos relacionados.
describe('Dashboard (RF41)', () => {
  it('exibe os indicadores e os gráficos', async () => {
    renderizar(<Dashboard />, { autenticado: true })
    expect(await screen.findByText('Trabalhos cadastrados')).toBeInTheDocument()
    expect(screen.getByLabelText('30')).toBeInTheDocument()
    expect(screen.getByRole('figure', { name: 'Trabalhos publicados por área' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Mensagens não lidas/ })).toHaveAttribute('href', '/admin/mensagens')
  })
})

// Grupo de casos relacionados.
describe('Gerenciar trabalhos (RF32-RF35)', () => {
  it('lista os trabalhos e altera a situação via PATCH (CA10)', async () => {
    let corpoRecebido: unknown
    server.use(
      http.patch(`${API}/admin/trabalhos/:id`, async ({ request }) => {
        corpoRecebido = await request.json()
        return HttpResponse.json({ data: { id: 1, situacao: 'rascunho', destaque: true } })
      }),
    )
    const { usuario } = renderizar(<TrabalhosAdmin />, { autenticado: true })
    const seletor = await screen.findByRole('combobox', { name: 'Situação de Assistente virtual com IA' })
    await usuario.selectOptions(seletor, 'rascunho')
    await waitFor(() => expect(corpoRecebido).toEqual({ situacao: 'rascunho' }))
    expect(seletor).toHaveValue('rascunho')
  })

  it('reverte a alteração otimista quando a API falha', async () => {
    server.use(http.patch(`${API}/admin/trabalhos/:id`, () => HttpResponse.json({ message: 'Falhou' }, { status: 500 })))
    const { usuario } = renderizar(<TrabalhosAdmin />, { autenticado: true })
    const seletor = await screen.findByRole('combobox', { name: 'Situação de Assistente virtual com IA' })
    await usuario.selectOptions(seletor, 'arquivado')
    await waitFor(() => expect(seletor).toHaveValue('publicado'))
  })

  it('administrador exclui com confirmação', async () => {
    let excluido = false
    server.use(
      http.delete(`${API}/admin/trabalhos/:id`, () => {
        excluido = true
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const { usuario } = renderizar(<TrabalhosAdmin />, { autenticado: true })
    await screen.findByRole('combobox', { name: /Situação de Assistente/ })
    const linha = screen.getByRole('link', { name: 'Assistente virtual com IA' }).closest('tr')!
    await usuario.click(within(linha).getByRole('button', { name: 'Excluir' }))
    await usuario.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Excluir' }))
    await waitFor(() => expect(excluido).toBe(true))
  })

  it('editor não vê o botão de excluir (RN09)', async () => {
    server.use(http.get(`${API}/perfil`, () => HttpResponse.json({ data: EDITOR })))
    renderizar(<TrabalhosAdmin />, { autenticado: true })
    await screen.findByRole('combobox', { name: /Situação de Assistente/ })
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Excluir' })).not.toBeInTheDocument())
  })
})

// Grupo de casos relacionados.
describe('Formulário de trabalho', () => {
  const abrirNovo = () => renderizar(<TrabalhoForm />, { url: '/admin/trabalhos/novo', caminho: '/admin/trabalhos/novo', autenticado: true })

  it('valida os campos obrigatórios e as regras antes de enviar (RN02, RN03, RN14)', async () => {
    const { usuario } = abrirNovo()
    await usuario.click(await screen.findByRole('button', { name: 'Cadastrar trabalho' }))
    expect(screen.getByText('Informe o título.')).toBeInTheDocument()
    expect(screen.getByText('Selecione a área do conhecimento.')).toBeInTheDocument()
    expect(screen.getByText('Selecione pelo menos um autor.')).toBeInTheDocument()
    expect(screen.getByText('Selecione o professor responsável.')).toBeInTheDocument()
  })

  it('limita a seleção a 5 autores (RN04)', async () => {
    const { usuario } = abrirNovo()
    await usuario.click(await screen.findByRole('button', { name: /^Autores/ }))
    for (const i of [1, 2, 3, 4, 5]) {
      await usuario.click(screen.getByRole('option', { name: new RegExp(`Autor ${i}`) }).querySelector('button')!)
    }
    expect(screen.getByText('(5/5)')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /Autor 6/ })).toHaveAttribute('aria-disabled', 'true')
  })

  it('carrega o trabalho existente para edição', async () => {
    renderizar(<TrabalhoForm />, { url: '/admin/trabalhos/1/editar', caminho: '/admin/trabalhos/:id/editar', autenticado: true })
    expect(await screen.findByDisplayValue('Assistente virtual com IA')).toBeInTheDocument()
    expect(screen.getByText('#chatbot')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Salvar alterações' })).toBeInTheDocument()
    expect(screen.getByText(/Cadastrado por Administrador Senac/)).toBeInTheDocument()
  })
})

// Grupo de casos relacionados.
describe('CrudPage genérica (via Autores)', () => {
  it('lista registros e cadastra com validação no modal', async () => {
    let criado: unknown
    server.use(
      http.post(`${API}/admin/autores`, async ({ request }) => {
        criado = await request.json()
        return HttpResponse.json({ data: { id: 99, nome: 'Novo' } }, { status: 201 })
      }),
    )
    const { usuario } = renderizar(<Autores />, { autenticado: true })
    expect(await screen.findByText('Autor 1')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Novo autor' }))
    const dialogo = screen.getByRole('dialog', { name: 'Novo autor' })
    await usuario.click(within(dialogo).getByRole('button', { name: 'Cadastrar' }))
    expect(within(dialogo).getByText('Campo obrigatório.')).toBeInTheDocument()
    await usuario.type(within(dialogo).getByLabelText(/Nome completo/), 'Joana Lima')
    await usuario.type(within(dialogo).getByLabelText('E-mail'), 'joana@example.com')
    await usuario.click(within(dialogo).getByRole('button', { name: 'Cadastrar' }))
    await waitFor(() => expect(criado).toEqual({ nome: 'Joana Lima', email: 'joana@example.com', curso_id: null }))
  })

  it('preenche o formulário ao editar', async () => {
    const { usuario } = renderizar(<Autores />, { autenticado: true })
    const linha = (await screen.findByText('Autor 2')).closest('tr')!
    await usuario.click(within(linha).getByRole('button', { name: 'Editar' }))
    expect(within(screen.getByRole('dialog', { name: 'Editar autor' })).getByDisplayValue('Autor 2')).toBeInTheDocument()
  })
})

// Grupo de casos relacionados.
describe('Mensagens', () => {
  it('abre a mensagem e marca como lida', async () => {
    let marcada: unknown
    server.use(
      http.patch(`${API}/admin/contatos/:id`, async ({ request }) => {
        marcada = await request.json()
        return HttpResponse.json({ data: { id: 1, nome: 'Rosana Lima', email: 'rosana@example.com', assunto: 'Participação', mensagem: 'Como inscrever projetos?', consentimento_lgpd: true, lida: true, created_at: '2026-12-01T10:00:00.000Z' } })
      }),
    )
    const { usuario } = renderizar(<Mensagens />, { autenticado: true })
    await usuario.click(await screen.findByRole('button', { name: /Rosana Lima/ }))
    expect(screen.getByRole('dialog', { name: 'Participação' })).toHaveTextContent('Como inscrever projetos?')
    await waitFor(() => expect(marcada).toEqual({ lida: true }))
  })
})

// Grupo de casos relacionados.
describe('Meu perfil', () => {
  it('exige que a confirmação da nova senha confira', async () => {
    const { usuario } = renderizar(<Perfil />, { autenticado: true })
    await usuario.type(await screen.findByLabelText(/Senha atual/), 'Admin@123')
    await usuario.type(screen.getByLabelText(/^Nova senha/), 'NovaSenha1')
    await usuario.type(screen.getByLabelText(/Confirmar nova senha/), 'Diferente1')
    await usuario.click(screen.getByRole('button', { name: 'Alterar senha' }))
    expect(screen.getByText('As senhas não conferem.')).toBeInTheDocument()
  })
})
