/** Dados de exemplo usados nos testes. */
import type { Area, Contato, Edicao, Estatisticas, Resumo, TrabalhoCard, TrabalhoDetalhe, Usuario } from '@/types'

/** Dados falsos usados nos testes (espelham as respostas da API). */
// Áreas.
export const AREAS: Area[] = [
  { id: 1, nome: 'Tecnologia da Informação', slug: 'tecnologia-da-informacao', descricao: 'Software e redes', cor: '#004A8D', icone: 'Cpu', total: 2, subareas: [{ id: 1, area_id: 1, nome: 'Inteligência Artificial', slug: 'ia' }] },
  { id: 2, nome: 'Gestão e Negócios', slug: 'gestao-e-negocios', descricao: 'Empreendedorismo', cor: '#F7941D', icone: 'Briefcase', total: 1, subareas: [] },
]

// Edições.
export const EDICOES: Edicao[] = [
  { id: 3, nome: '3ª Mostra', slug: 'mostra-2026', ano: 2026, tema: 'Futuro', descricao: 'Atual', data_inicio: '2026-11-16', data_fim: '2026-11-20', local: 'Joinville', ativa: true, total: 2 },
  { id: 2, nome: '2ª Mostra', slug: 'mostra-2025', ano: 2025, tema: 'Tecnologia', descricao: null, data_inicio: null, data_fim: null, local: null, ativa: false, total: 1 },
]

// Campos comuns aos trabalhos.
const base = {
  situacao: 'publicado' as const,
  publicado_em: '2026-11-16T13:00:00.000Z',
  subarea: null,
  edicao: { id: 3, nome: '3ª Mostra', slug: 'mostra-2026', ano: 2026 },
  instituicao: { id: 1, nome: 'Faculdade Senac Joinville', sigla: 'Senac', cidade: 'Joinville', estado: 'SC' },
  curso: { id: 1, nome: 'ADS' },
  capa: { url: 'http://img/1.webp', miniatura_url: 'http://img/1-thumb.webp', texto_alternativo: 'Capa do projeto' },
}

// Cartões de trabalho.
export const TRABALHOS: TrabalhoCard[] = [
  { ...base, id: 1, titulo: 'Assistente virtual com IA', slug: 'assistente-virtual', resumo: 'Chatbot acadêmico que responde dúvidas.', ano: 2026, destaque: true, visualizacoes: 120, area: { id: 1, nome: 'Tecnologia da Informação', slug: 'tecnologia-da-informacao', cor: '#004A8D', icone: 'Cpu' }, autores: [{ id: 1, nome: 'Ana Clara Martins' }, { id: 2, nome: 'Bruno Costa' }] },
  { ...base, id: 2, titulo: 'Gestão de estoque para restaurantes', slug: 'gestao-estoque', resumo: 'Aplicativo de controle de insumos.', ano: 2026, destaque: false, visualizacoes: 40, area: { id: 2, nome: 'Gestão e Negócios', slug: 'gestao-e-negocios', cor: '#F7941D', icone: 'Briefcase' }, autores: [{ id: 3, nome: 'Carla Dias' }], capa: null },
]

// Trabalho completo.
export const DETALHE: TrabalhoDetalhe = {
  ...TRABALHOS[0],
  unidade_curricular: 'Projeto Integrador IV',
  video_url: 'https://www.youtube.com/watch?v=aircAruvnKk',
  edicao_id: 3,
  area_id: 1,
  subarea_id: 1,
  curso_id: 1,
  instituicao_id: 1,
  subarea: { id: 1, nome: 'Inteligência Artificial' },
  autores: [
    { id: 1, nome: 'Ana Clara Martins', ordem: 1, curso: { id: 1, nome: 'ADS' } },
    { id: 2, nome: 'Bruno Costa', ordem: 2, curso: null },
  ],
  orientadores: [
    { id: 1, nome: 'Prof. Dr. Ricardo Albuquerque', titulacao: 'doutor', tipo: 'responsavel' },
    { id: 2, nome: 'Profa. Ma. Juliana Kowalski', titulacao: 'mestre', tipo: 'colaborador' },
  ],
  palavrasChave: [
    { id: 1, termo: 'inteligência artificial' },
    { id: 2, termo: 'chatbot' },
  ],
  imagens: [
    { id: 10, trabalho_id: 1, tipo: 'imagem', nome_original: 'a.webp', caminho: 'a.webp', mime_type: 'image/webp', tamanho: 1000, legenda: 'Capa', texto_alternativo: 'Tela do chatbot', ordem: 1, url: 'http://img/a.webp', miniatura_url: 'http://img/a-thumb.webp' },
    { id: 11, trabalho_id: 1, tipo: 'imagem', nome_original: 'b.webp', caminho: 'b.webp', mime_type: 'image/webp', tamanho: 1000, legenda: null, texto_alternativo: 'Equipe apresentando', ordem: 2, url: 'http://img/b.webp', miniatura_url: 'http://img/b-thumb.webp' },
  ],
  documentos: [
    { id: 12, trabalho_id: 1, tipo: 'documento', nome_original: 'poster.pdf', caminho: 'p.pdf', mime_type: 'application/pdf', tamanho: 2048, legenda: 'Pôster do trabalho', texto_alternativo: null, ordem: 1, url: 'http://img/p.pdf', miniatura_url: 'http://img/p.pdf' },
  ],
  links: [{ id: 1, tipo: 'repositorio', titulo: 'Código-fonte', url: 'https://github.com/topics/chatbot' }],
  relacionados: [TRABALHOS[1]],
}

// Dados da página inicial.
export const RESUMO: Resumo = {
  edicao: EDICOES[0],
  estatisticas: { totalPublicados: 26, totalEdicao: 13, totalEdicoes: 3, totalAreas: 6, totalInstituicoes: 4, totalAutores: 34 },
  areas: AREAS,
  destaques: [TRABALHOS[0]],
  recentes: TRABALHOS,
}

// Usuários.
export const ADMIN: Usuario = { id: 1, nome: 'Administrador Senac', email: 'admin@senac.br', papel: 'admin', ativo: true }
export const EDITOR: Usuario = { id: 2, nome: 'Editora da Mostra', email: 'editor@senac.br', papel: 'editor', ativo: true }

// Indicadores do painel.
export const ESTATISTICAS: Estatisticas = {
  totais: { trabalhos: 30, publicados: 26, rascunhos: 2, arquivados: 2, autores: 40, orientadores: 12, usuarios: 3, mensagensNaoLidas: 2, visualizacoes: 12532 },
  porArea: [{ id: 1, nome: 'Tecnologia da Informação', cor: '#004A8D', total: 6 }],
  porEdicao: [{ id: 3, nome: '3ª Mostra', ano: 2026, ativa: true, total: 16 }],
  maisVistos: TRABALHOS,
  atualizadosRecentemente: TRABALHOS.map((t) => ({ ...t, updated_at: '2026-12-04T10:00:00.000Z' })),
}

// Mensagens de contato.
export const CONTATOS: Contato[] = [
  { id: 1, nome: 'Rosana Lima', email: 'rosana@example.com', assunto: 'Participação', mensagem: 'Como inscrever projetos?', consentimento_lgpd: true, lida: false, created_at: '2026-12-01T10:00:00.000Z' },
]
