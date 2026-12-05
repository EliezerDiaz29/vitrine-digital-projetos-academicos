/* Tipos compartilhados que espelham as respostas da API REST. */

// Valores fixos usados pela API.
export type Situacao = 'rascunho' | 'publicado' | 'arquivado'
export type Papel = 'admin' | 'editor'
export type TipoOrientador = 'responsavel' | 'colaborador'
export type TipoLink = 'video' | 'repositorio' | 'site' | 'artigo' | 'outro'
export type Titulacao = 'especialista' | 'mestre' | 'doutor' | 'pos_doutor' | 'outro'
export type NivelCurso = 'tecnico' | 'graduacao' | 'pos_graduacao' | 'livre'

// Formatos das respostas.
export interface Meta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface Colecao<T, M = Meta> {
  data: T[]
  meta: M
}

export interface Item<T> {
  data: T
}

// Subárea do conhecimento.
export interface Subarea {
  id: number
  area_id: number
  nome: string
  slug: string
  area?: Pick<Area, 'id' | 'nome' | 'cor'>
}

// Área do conhecimento.
export interface Area {
  id: number
  nome: string
  slug: string
  descricao: string | null
  cor: string
  icone: string
  subareas?: Subarea[]
  total?: number
  total_trabalhos?: number
}

// Edição da mostra.
export interface Edicao {
  id: number
  nome: string
  slug: string
  ano: number
  tema: string | null
  descricao: string | null
  data_inicio: string | null
  data_fim: string | null
  local: string | null
  ativa: boolean
  total?: number
  total_trabalhos?: number
  total_publicados?: number
}

// Instituição de ensino.
export interface Instituicao {
  id: number
  nome: string
  sigla: string | null
  cidade?: string | null
  estado?: string | null
  site?: string | null
  total_cursos?: number
  total_trabalhos?: number
}

// Curso.
export interface Curso {
  id: number
  nome: string
  nivel?: NivelCurso
  instituicao_id: number
  instituicao?: Pick<Instituicao, 'id' | 'nome' | 'sigla'>
  total_trabalhos?: number
}

// Autor.
export interface Autor {
  id: number
  nome: string
  email?: string | null
  curso_id?: number | null
  curso?: Pick<Curso, 'id' | 'nome'> | null
  ordem?: number
  total_trabalhos?: number
}

// Professor orientador.
export interface Orientador {
  id: number
  nome: string
  email?: string | null
  titulacao: Titulacao | null
  instituicao_id?: number | null
  instituicao?: Pick<Instituicao, 'id' | 'nome' | 'sigla'> | null
  tipo?: TipoOrientador
  total_trabalhos?: number
}

// Palavra-chave.
export interface PalavraChave {
  id: number
  termo: string
  total_trabalhos?: number
}

// Imagem ou documento anexado.
export interface Arquivo {
  id: number
  trabalho_id: number
  tipo: 'imagem' | 'documento'
  nome_original: string
  caminho: string
  mime_type: string
  tamanho: number
  legenda: string | null
  texto_alternativo: string | null
  ordem: number
  url: string
  miniatura_url: string
}

// Endereço externo.
export interface Link {
  id: number
  tipo: TipoLink
  titulo: string
  url: string
}

// Imagem de capa.
export interface Capa {
  url: string
  miniatura_url: string
  texto_alternativo: string
}

/** Formato usado nos cards da vitrine. */
// Trabalho resumido, usado nas listas.
export interface TrabalhoCard {
  id: number
  titulo: string
  slug: string
  resumo: string
  ano: number
  situacao: Situacao
  destaque: boolean
  visualizacoes: number
  publicado_em: string | null
  updated_at?: string
  area: Pick<Area, 'id' | 'nome' | 'slug' | 'cor' | 'icone'>
  subarea: Pick<Subarea, 'id' | 'nome'> | null
  edicao: Pick<Edicao, 'id' | 'nome' | 'slug' | 'ano'>
  instituicao: Pick<Instituicao, 'id' | 'nome' | 'sigla' | 'cidade' | 'estado'>
  curso: Pick<Curso, 'id' | 'nome'>
  autores: Pick<Autor, 'id' | 'nome'>[]
  capa: Capa | null
}

/** Formato completo da página de detalhes. */
// Trabalho completo, usado na página de detalhes.
export interface TrabalhoDetalhe extends Omit<TrabalhoCard, 'autores'> {
  unidade_curricular: string | null
  video_url: string | null
  edicao_id: number
  area_id: number
  subarea_id: number | null
  curso_id: number
  instituicao_id: number
  autores: Autor[]
  orientadores: Orientador[]
  palavrasChave: PalavraChave[]
  imagens: Arquivo[]
  documentos: Arquivo[]
  links: Link[]
  relacionados?: TrabalhoCard[]
  criador?: { id: number; nome: string } | null
  editor?: { id: number; nome: string } | null
}

// Paginação com a contagem por área.
export interface MetaTrabalhos extends Meta {
  contagemPorArea: Record<string, number>
}

// Resposta da página inicial.
export interface Resumo {
  edicao: Edicao | null
  estatisticas: {
    totalPublicados: number
    totalEdicao: number
    totalEdicoes: number
    totalAreas: number
    totalInstituicoes: number
    totalAutores: number
  }
  areas: Area[]
  destaques: TrabalhoCard[]
  recentes: TrabalhoCard[]
}

// Opções dos filtros da vitrine.
export interface OpcoesFiltros {
  instituicoes: Pick<Instituicao, 'id' | 'nome' | 'sigla'>[]
  cursos: Pick<Curso, 'id' | 'nome' | 'instituicao_id'>[]
  anos: number[]
}

/** Autor com trabalhos publicados, como retornado pela API pública. */
export interface AutorPublico {
  id: number
  nome: string
  total: number
}

/** Instituição com trabalhos publicados, como retornada pela API pública. */
export interface InstituicaoPublica {
  id: number
  nome: string
  sigla: string | null
  total: number
}

// Parâmetros de pesquisa.
export interface FiltrosTrabalhos {
  q?: string
  /** Ids de autores separados por vírgula: traz trabalhos de qualquer um deles. */
  autores?: string
  area?: string
  edicao?: string
  autor?: string
  instituicao?: string
  curso?: string
  palavra?: string
  ano?: string
  ordenar?: 'recentes' | 'antigos' | 'titulo' | 'populares'
  situacao?: Situacao | ''
  page?: number
  limit?: number
}

// Usuário da área restrita.
export interface Usuario {
  id: number
  nome: string
  email: string
  papel: Papel
  ativo: boolean
  ultimo_acesso?: string | null
  created_at?: string
}

// Mensagem recebida.
export interface Contato {
  id: number
  nome: string
  email: string
  assunto: string
  mensagem: string
  consentimento_lgpd: boolean
  lida: boolean
  created_at: string
}

// Indicadores do painel.
export interface Estatisticas {
  totais: {
    trabalhos: number
    publicados: number
    rascunhos: number
    arquivados: number
    autores: number
    orientadores: number
    usuarios: number
    mensagensNaoLidas: number
    visualizacoes: number
  }
  porArea: { id: number; nome: string; cor: string; total: number }[]
  porEdicao: { id: number; nome: string; ano: number; ativa: boolean; total: number }[]
  maisVistos: TrabalhoCard[]
  atualizadosRecentemente: TrabalhoCard[]
}

// Formato dos erros da API.
export interface ErroApi {
  message: string
  errors?: { field: string; message: string }[]
}
