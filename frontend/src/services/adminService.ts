import { api, limparParametros } from './api'
import type {
  Area,
  Arquivo,
  Autor,
  Colecao,
  Contato,
  Curso,
  Edicao,
  Estatisticas,
  FiltrosTrabalhos,
  Instituicao,
  Item,
  Orientador,
  PalavraChave,
  Situacao,
  Subarea,
  TipoLink,
  TipoOrientador,
  TrabalhoCard,
  TrabalhoDetalhe,
  Usuario,
} from '@/types'

type Params = Record<string, string | number | boolean | undefined>

/** Cria um cliente REST padrão (index, show, store, update, destroy) para um recurso. */
export function recursoRest<T, TPayload = Partial<T>>(caminho: string) {
  const base = `/admin/${caminho}`
  return {
    async listar(params: Params = {}) {
      const { data } = await api.get<Colecao<T>>(base, { params: limparParametros(params) })
      return data
    },
    async obter(id: number) {
      const { data } = await api.get<Item<T>>(`${base}/${id}`)
      return data.data
    },
    async criar(payload: TPayload) {
      const { data } = await api.post<Item<T>>(base, payload)
      return data.data
    },
    async atualizar(id: number, payload: TPayload) {
      const { data } = await api.put<Item<T>>(`${base}/${id}`, payload)
      return data.data
    },
    async remover(id: number) {
      await api.delete(`${base}/${id}`)
    },
  }
}

export interface TrabalhoPayload {
  titulo: string
  resumo: string
  unidade_curricular?: string
  ano: number
  situacao: Situacao
  destaque: boolean
  video_url?: string
  edicao_id: number
  area_id: number
  subarea_id?: number | null
  curso_id: number
  autores: number[]
  orientadores: { id: number; tipo: TipoOrientador }[]
  palavras_chave: string[]
  links: { tipo: TipoLink; titulo: string; url: string }[]
}

const trabalhosBase = recursoRest<TrabalhoDetalhe, TrabalhoPayload>('trabalhos')

export const adminService = {
  estatisticas: async () => (await api.get<Item<Estatisticas>>('/admin/estatisticas')).data.data,

  trabalhos: {
    ...trabalhosBase,
    async listar(filtros: FiltrosTrabalhos = {}) {
      const { data } = await api.get<Colecao<TrabalhoCard>>('/admin/trabalhos', { params: limparParametros(filtros) })
      return data
    },
    /** PATCH parcial: situação e/ou destaque. */
    async atualizarParcial(id: number, dados: { situacao?: Situacao; destaque?: boolean }) {
      const { data } = await api.patch<Item<{ id: number; situacao: Situacao; destaque: boolean }>>(
        `/admin/trabalhos/${id}`,
        dados,
      )
      return data.data
    },
    arquivos: {
      async listar(trabalhoId: number) {
        return (await api.get<Item<Arquivo[]>>(`/admin/trabalhos/${trabalhoId}/arquivos`)).data.data
      },
      async enviar(trabalhoId: number, arquivos: File[], extras: { legenda?: string } = {}, onProgress?: (p: number) => void) {
        const form = new FormData()
        arquivos.forEach((arquivo) => form.append('arquivos', arquivo))
        if (extras.legenda) form.append('legenda', extras.legenda)
        const { data } = await api.post<Item<Arquivo[]>>(`/admin/trabalhos/${trabalhoId}/arquivos`, form, {
          onUploadProgress: (e) => onProgress?.(e.total ? Math.round((e.loaded / e.total) * 100) : 0),
        })
        return data.data
      },
      async atualizar(trabalhoId: number, arquivoId: number, dados: Partial<Pick<Arquivo, 'legenda' | 'texto_alternativo' | 'ordem'>>) {
        return (await api.patch<Item<Arquivo>>(`/admin/trabalhos/${trabalhoId}/arquivos/${arquivoId}`, dados)).data.data
      },
      async remover(trabalhoId: number, arquivoId: number) {
        await api.delete(`/admin/trabalhos/${trabalhoId}/arquivos/${arquivoId}`)
      },
    },
  },

  areas: recursoRest<Area>('areas'),
  subareas: recursoRest<Subarea>('subareas'),
  edicoes: recursoRest<Edicao>('edicoes'),
  instituicoes: recursoRest<Instituicao>('instituicoes'),
  cursos: recursoRest<Curso>('cursos'),
  autores: recursoRest<Autor>('autores'),
  orientadores: recursoRest<Orientador>('orientadores'),
  palavrasChave: recursoRest<PalavraChave>('palavras-chave'),
  usuarios: recursoRest<Usuario, Partial<Usuario> & { senha?: string }>('usuarios'),

  contatos: {
    ...recursoRest<Contato>('contatos'),
    async marcarLida(id: number, lida: boolean) {
      return (await api.patch<Item<Contato>>(`/admin/contatos/${id}`, { lida })).data.data
    },
  },
}
