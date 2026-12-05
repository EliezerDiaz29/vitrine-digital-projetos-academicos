import { api, limparParametros } from './api'
import type {
  Area,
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

export interface NovoContato {
  nome: string
  email: string
  assunto: string
  mensagem: string
  consentimento_lgpd: boolean
}

/** Recursos públicos da vitrine (somente trabalhos publicados). */
export const publicService = {
  async resumo() {
    const { data } = await api.get<Item<Resumo>>('/public/resumo')
    return data.data
  },

  async trabalhos(filtros: FiltrosTrabalhos = {}) {
    const { data } = await api.get<Colecao<TrabalhoCard, MetaTrabalhos>>('/public/trabalhos', {
      params: limparParametros(filtros),
    })
    return data
  },

  async trabalho(slug: string) {
    const { data } = await api.get<Item<TrabalhoDetalhe>>(`/public/trabalhos/${encodeURIComponent(slug)}`)
    return data.data
  },

  async areas(edicaoId?: number) {
    const { data } = await api.get<Item<Area[]>>('/public/areas', { params: limparParametros({ edicao: edicaoId }) })
    return data.data
  },

  async edicoes() {
    const { data } = await api.get<Colecao<Edicao, { atualId: number | null }>>('/public/edicoes')
    return data
  },

  async filtros() {
    const { data } = await api.get<Item<OpcoesFiltros>>('/public/filtros')
    return data.data
  },

  async enviarContato(contato: NovoContato) {
    const { data } = await api.post<{ message: string }>('/public/contatos', contato)
    return data
  },
}
