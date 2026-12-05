/** Servidor simulado (MSW). */
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { config } from '@/config'
import { ADMIN, AREAS, CONTATOS, DETALHE, EDICOES, ESTATISTICAS, RESUMO, TRABALHOS } from './fixtures'

// Usa a mesma URL base da aplicação (VITE_API_URL), seja qual for o .env.
export const API = config.apiUrl

// Monta uma resposta paginada.
const colecao = <T,>(data: T[], extra: object = {}) => ({ data, meta: { total: data.length, page: 1, limit: 20, totalPages: 1, ...extra } })

/** Handlers padrão do MSW: simulam a API REST para os testes de componentes e páginas. */
export const handlers = [
  http.get(`${API}/public/resumo`, () => HttpResponse.json({ data: RESUMO })),
  http.get(`${API}/public/trabalhos`, ({ request }) => {
    const url = new URL(request.url)
    const q = url.searchParams.get('q')?.toLowerCase()
    const area = url.searchParams.get('area')
    let lista = TRABALHOS
    if (q) lista = lista.filter((t) => t.titulo.toLowerCase().includes(q))
    if (area) lista = lista.filter((t) => t.area.slug === area)
    return HttpResponse.json(colecao(lista, { limit: 12, contagemPorArea: { 1: 1, 2: 1 } }))
  }),
  http.get(`${API}/public/trabalhos/:slug`, ({ params }) =>
    params.slug === DETALHE.slug ? HttpResponse.json({ data: DETALHE }) : HttpResponse.json({ message: 'Trabalho não encontrado.' }, { status: 404 }),
  ),
  http.get(`${API}/public/areas`, () => HttpResponse.json({ data: AREAS })),
  http.get(`${API}/public/edicoes`, () => HttpResponse.json({ data: EDICOES, meta: { atualId: 3 } })),
  http.get(`${API}/public/filtros`, () =>
    HttpResponse.json({ data: { instituicoes: [{ id: 1, nome: 'Faculdade Senac Joinville', sigla: 'Senac' }], cursos: [{ id: 1, nome: 'ADS', instituicao_id: 1 }], anos: [2026, 2025] } }),
  ),
  http.get(`${API}/public/autores`, () =>
    HttpResponse.json({ data: [{ id: 1, nome: 'Ana Clara Martins', total: 1 }, { id: 2, nome: 'Bruno Costa', total: 1 }, { id: 3, nome: 'Carla Dias', total: 1 }] }),
  ),
  http.get(`${API}/public/instituicoes`, () => HttpResponse.json({ data: [{ id: 1, nome: 'Faculdade Senac Joinville', sigla: 'Senac', total: 2 }] })),
  http.post(`${API}/public/contatos`, () => HttpResponse.json({ data: { id: 1 }, message: 'Mensagem enviada com sucesso!' }, { status: 201 })),

  http.post(`${API}/sessoes`, async ({ request }) => {
    const { email, senha } = (await request.json()) as { email: string; senha: string }
    if (email === 'admin@senac.br' && senha === 'Admin@123') return HttpResponse.json({ data: { token: 'token-valido', usuario: ADMIN } }, { status: 201 })
    return HttpResponse.json({ message: 'E-mail ou senha inválidos.' }, { status: 401 })
  }),
  http.post(`${API}/sessoes/renovacao`, () => HttpResponse.json({ data: { token: 'token-valido', inatividadeMinutos: 15 } }, { status: 201 })),
  http.get(`${API}/perfil`, ({ request }) =>
    request.headers.get('authorization') === 'Bearer token-valido' ? HttpResponse.json({ data: ADMIN }) : HttpResponse.json({ message: 'Token inválido.' }, { status: 401 }),
  ),
  http.patch(`${API}/perfil/senha`, () => new HttpResponse(null, { status: 204 })),

  http.get(`${API}/admin/estatisticas`, () => HttpResponse.json({ data: ESTATISTICAS })),
  http.get(`${API}/admin/trabalhos`, () => HttpResponse.json(colecao(TRABALHOS, { limit: 10 }))),
  http.get(`${API}/admin/trabalhos/:id`, () => HttpResponse.json({ data: { ...DETALHE, criador: { id: 1, nome: 'Administrador Senac' } } })),
  http.patch(`${API}/admin/trabalhos/:id`, async ({ request, params }) => {
    const corpo = (await request.json()) as object
    return HttpResponse.json({ data: { id: Number(params.id), situacao: 'publicado', destaque: false, ...corpo } })
  }),
  http.delete(`${API}/admin/trabalhos/:id`, () => new HttpResponse(null, { status: 204 })),
  http.get(`${API}/admin/areas`, () => HttpResponse.json(colecao(AREAS))),
  http.get(`${API}/admin/edicoes`, () => HttpResponse.json(colecao(EDICOES))),
  http.get(`${API}/admin/cursos`, () => HttpResponse.json(colecao([{ id: 1, nome: 'ADS', instituicao_id: 1, instituicao: { id: 1, nome: 'Senac', sigla: 'Senac' } }]))),
  http.get(`${API}/admin/autores`, () =>
    HttpResponse.json(colecao([1, 2, 3, 4, 5, 6].map((i) => ({ id: i, nome: `Autor ${i}`, curso: { id: 1, nome: 'ADS' }, total_trabalhos: i })))),
  ),
  http.get(`${API}/admin/orientadores`, () => HttpResponse.json(colecao([1, 2, 3, 4, 5].map((i) => ({ id: i, nome: `Professor ${i}`, titulacao: 'mestre' }))))),
  http.get(`${API}/admin/palavras-chave`, () => HttpResponse.json(colecao([{ id: 1, termo: 'iot', total_trabalhos: 2 }]))),
  http.get(`${API}/admin/instituicoes`, () => HttpResponse.json(colecao([{ id: 1, nome: 'Faculdade Senac Joinville', sigla: 'Senac', cidade: 'Joinville', estado: 'SC', total_cursos: 1, total_trabalhos: 3 }]))),
  http.get(`${API}/admin/contatos`, () => HttpResponse.json(colecao(CONTATOS))),
  http.get(`${API}/admin/usuarios`, () => HttpResponse.json(colecao([ADMIN]))),
]

// Instância usada pelos testes.
export const server = setupServer(...handlers)
