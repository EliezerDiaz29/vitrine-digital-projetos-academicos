/** Chamadas da área pública. */
import { api, limparParametros } from './api'
import type {
  Area,
  AutorPublico,
  InstituicaoPublica,
  Colecao,
  Edicao,
  FiltrosTrabalhos,
  Item,
  MetaTrabalhos,
  OpcoesFiltros,
  Resumo,
  TrabalhoCard,
  TrabalhoDetalhe,
} from '@/types'

// Corpo do formulário de contato.
export interface NovoContato {
  nome: string
  email: string
  assunto: string
  mensagem: string
  consentimento_lgpd: boolean
}

/** Recursos públicos da vitrine (somente trabalhos publicados). */
export const publicService = {
  // Dados da página inicial.
  async resumo() {
    const { data } = await api.get<Item<Resumo>>('/public/resumo')
    return data.data
  },

  // Listagem filtrada.
  async trabalhos(filtros: FiltrosTrabalhos = {}) {
    const { data } = await api.get<Colecao<TrabalhoCard, MetaTrabalhos>>('/public/trabalhos', {
      params: limparParametros(filtros),
    })
    return data
  },

  // Detalhe de um trabalho.
  async trabalho(slug: string) {
    const { data } = await api.get<Item<TrabalhoDetalhe>>(`/public/trabalhos/${encodeURIComponent(slug)}`)
    return data.data
  },

  // Áreas e edições.
  async areas(edicaoId?: number) {
    const { data } = await api.get<Item<Area[]>>('/public/areas', { params: limparParametros({ edicao: edicaoId }) })
    return data.data
  },

  // Edições com a indicação da atual.
  async edicoes() {
    const { data } = await api.get<Colecao<Edicao, { atualId: number | null }>>('/public/edicoes')
    return data
  },

  // Opções dos filtros.
  async filtros() {
    const { data } = await api.get<Item<OpcoesFiltros>>('/public/filtros')
    return data.data
  },

  // Autores com trabalhos publicados.
  async autores() {
    const { data } = await api.get<Item<AutorPublico[]>>('/public/autores')
    return data.data
  },

  // Instituições com trabalhos publicados.
  async instituicoes() {
    const { data } = await api.get<Item<InstituicaoPublica[]>>('/public/instituicoes')
    return data.data
  },

  // Envio da mensagem de contato.
  async enviarContato(contato: NovoContato) {
    const { data } = await api.post<{ message: string }>('/public/contatos', contato)
    return data
  },
}
