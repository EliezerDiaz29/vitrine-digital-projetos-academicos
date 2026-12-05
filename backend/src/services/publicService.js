/** Consultas e ações da área pública da vitrine (somente trabalhos publicados). */
import { Op } from 'sequelize';
import {
  sequelize,
  Trabalho,
  Area,
  Edicao,
  Instituicao,
  Curso,
  Autor,
  Orientador,
  PalavraChave,
  Arquivo,
  Link,
  Contato,
} from '../models/index.js';
import AppError from '../utils/AppError.js';
import {
  montarFiltros,
  includesCard,
  hidratarCards,
  contarPorArea,
  edicaoAtual,
  ORDENACOES,
} from './trabalhoQueryService.js';
import { parsePagination, paginationMeta } from '../utils/pagination.js';

// Condição aplicada a toda consulta pública.
const PUBLICADO = { situacao: 'publicado' };
// Campos de auditoria que não devem ser expostos na API pública.
const CAMPOS_INTERNOS = ['criado_por', 'atualizado_por'];

/** Áreas com a quantidade de trabalhos publicados (opcionalmente por edição). */
export async function areasComContagem(edicaoId) {
  const where = edicaoId ? { ...PUBLICADO, edicao_id: edicaoId } : PUBLICADO;
  const [areas, contagem] = await Promise.all([
    Area.findAll({ order: [['nome', 'ASC']], include: ['subareas'] }),
    contarPorArea(where),
  ]);
  return areas.map((area) => ({ ...area.toJSON(), total: contagem[area.id] || 0 }));
}

// Dados agregados da página inicial: edição atual, números, áreas, destaques e recentes.
export async function dadosHome() {
  const edicao = await edicaoAtual();
  const whereEdicao = edicao ? { ...PUBLICADO, edicao_id: edicao.id } : PUBLICADO;

  // Contagens e listas buscadas em paralelo.
  const [totalPublicados, totalEdicao, totalEdicoes, totalInstituicoes, totalAutores, areas, destaquesRaw, recentesRaw] =
    await Promise.all([
      Trabalho.count({ where: PUBLICADO }),
      Trabalho.count({ where: whereEdicao }),
      Edicao.count(),
      Trabalho.count({ where: PUBLICADO, distinct: true, col: 'instituicao_id' }),
      sequelize
        .query(
          `SELECT COUNT(DISTINCT ta.autor_id) AS total FROM trabalho_autores ta
           JOIN trabalhos t ON t.id = ta.trabalho_id WHERE t.situacao = 'publicado'`,
          { plain: true },
        )
        .then((r) => Number(r?.total || 0)),
      areasComContagem(edicao?.id),
      Trabalho.findAll({
        where: { ...PUBLICADO, destaque: true },
        attributes: { exclude: CAMPOS_INTERNOS },
        include: includesCard(),
        order: ORDENACOES.recentes,
        limit: 6,
      }),
      Trabalho.findAll({
        where: PUBLICADO,
        attributes: { exclude: CAMPOS_INTERNOS },
        include: includesCard(),
        order: ORDENACOES.recentes,
        limit: 4,
      }),
    ]);

  return {
    edicao,
    estatisticas: {
      totalPublicados,
      totalEdicao,
      totalEdicoes,
      totalAreas: areas.length,
      totalInstituicoes,
      totalAutores,
    },
    areas,
    destaques: await hidratarCards(destaquesRaw),
    recentes: await hidratarCards(recentesRaw),
  };
}

// Listagem paginada com filtros e a contagem por área (RF08 a RF18).
export async function listarTrabalhosPublicos(query) {
  const paginacao = parsePagination(query);
  const ordem = ORDENACOES[query.ordenar] || ORDENACOES.recentes;

  // Um filtro para a lista e outro, sem a área, para os números das abas.
  const [where, whereSemArea] = await Promise.all([
    montarFiltros(query, { publico: true }),
    montarFiltros(query, { publico: true, ignorarArea: true }),
  ]);

  const [{ rows, count }, contagemAreas] = await Promise.all([
    Trabalho.findAndCountAll({
      where,
      attributes: { exclude: CAMPOS_INTERNOS },
      include: includesCard(),
      order: ordem,
      limit: paginacao.limit,
      offset: paginacao.offset,
      distinct: true,
    }),
    contarPorArea(whereSemArea),
  ]);

  return {
    data: await hidratarCards(rows),
    meta: paginationMeta(count, paginacao),
    // Quantidade por área considerando os demais filtros (abas da vitrine).
    contagemPorArea: contagemAreas,
  };
}

// Edições, da mais nova para a mais antiga, com o total publicado em cada uma.
export async function edicoesComContagem() {
  const [edicoes, contagem] = await Promise.all([
    Edicao.findAll({ order: [['ano', 'DESC'], ['id', 'DESC']] }),
    Trabalho.findAll({
      where: PUBLICADO,
      attributes: ['edicao_id', [sequelize.fn('COUNT', sequelize.col('id')), 'total']],
      group: ['edicao_id'],
      raw: true,
    }),
  ]);
  const mapa = Object.fromEntries(contagem.map((c) => [c.edicao_id, Number(c.total)]));
  return edicoes.map((e) => ({ ...e.toJSON(), total: mapa[e.id] || 0 }));
}

/** Opções dos filtros da vitrine (somente valores com trabalhos publicados). */
export async function opcoesFiltros() {
  const [instituicoes, cursos, anos] = await Promise.all([
    Instituicao.findAll({
      attributes: ['id', 'nome', 'sigla'],
      where: { id: sequelize.literal(`id IN (SELECT instituicao_id FROM trabalhos WHERE situacao = 'publicado')`) },
      order: [['nome', 'ASC']],
    }),
    Curso.findAll({
      attributes: ['id', 'nome', 'instituicao_id'],
      where: { id: sequelize.literal(`id IN (SELECT curso_id FROM trabalhos WHERE situacao = 'publicado')`) },
      order: [['nome', 'ASC']],
    }),
    Trabalho.findAll({
      where: PUBLICADO,
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('ano')), 'ano']],
      order: [['ano', 'DESC']],
      raw: true,
    }),
  ]);
  return { instituicoes, cursos, anos: anos.map((a) => a.ano) };
}

/** Autores com ao menos um trabalho publicado, com a respectiva quantidade. */
export async function autoresComContagem() {
  const linhas = await sequelize.query(
    `SELECT a.id, a.nome, COUNT(DISTINCT t.id) AS total
       FROM autores a
       JOIN trabalho_autores ta ON ta.autor_id = a.id
       JOIN trabalhos t ON t.id = ta.trabalho_id
      WHERE t.situacao = 'publicado'
      GROUP BY a.id, a.nome
      ORDER BY a.nome ASC`,
    { type: sequelize.QueryTypes.SELECT },
  );
  return linhas.map((l) => ({ id: l.id, nome: l.nome, total: Number(l.total) }));
}

/** Instituições com ao menos um trabalho publicado, com a respectiva quantidade. */
export async function instituicoesComContagem() {
  const linhas = await sequelize.query(
    `SELECT i.id, i.nome, i.sigla, COUNT(t.id) AS total
       FROM instituicoes i
       JOIN trabalhos t ON t.instituicao_id = i.id
      WHERE t.situacao = 'publicado'
      GROUP BY i.id, i.nome, i.sigla
      ORDER BY total DESC, i.nome ASC`,
    { type: sequelize.QueryTypes.SELECT },
  );
  return linhas.map((l) => ({ id: l.id, nome: l.nome, sigla: l.sigla, total: Number(l.total) }));
}

/** Includes completos da página de detalhes (RF19-RF30). */
export const includesDetalhe = () => [
  ...includesCard(),
  {
    model: Autor,
    as: 'autores',
    attributes: ['id', 'nome'],
    through: { attributes: ['ordem'] },
    include: [{ model: Curso, as: 'curso', attributes: ['id', 'nome'] }],
  },
  {
    model: Orientador,
    as: 'orientadores',
    attributes: ['id', 'nome', 'titulacao'],
    through: { attributes: ['tipo'] },
  },
  { model: PalavraChave, as: 'palavrasChave', attributes: ['id', 'termo'], through: { attributes: [] } },
  { model: Arquivo, as: 'arquivos' },
  { model: Link, as: 'links' },
];

/** Normaliza a ordem de autores/orientadores/arquivos para o JSON de resposta. */
export function formatarDetalhe(trabalho) {
  const json = trabalho.toJSON();
  json.autores = (json.autores || [])
    .sort((a, b) => (a.TrabalhoAutor?.ordem ?? 0) - (b.TrabalhoAutor?.ordem ?? 0))
    .map(({ TrabalhoAutor: vinculo, ...autor }) => ({ ...autor, ordem: vinculo?.ordem ?? 1 }));
  json.orientadores = (json.orientadores || [])
    .map(({ TrabalhoOrientador: vinculo, ...o }) => ({ ...o, tipo: vinculo?.tipo ?? 'colaborador' }))
    .sort((a, b) => (a.tipo === 'responsavel' ? -1 : b.tipo === 'responsavel' ? 1 : a.nome.localeCompare(b.nome)));
  const arquivos = (json.arquivos || []).sort((a, b) => a.ordem - b.ordem || a.id - b.id);
  json.imagens = arquivos.filter((a) => a.tipo === 'imagem');
  json.documentos = arquivos.filter((a) => a.tipo === 'documento');
  delete json.arquivos;
  return json;
}

// Detalhe de um trabalho publicado, por id ou slug, com relacionados da mesma área.
export async function detalheTrabalhoPublico(slugOuId) {
  const where = /^\d+$/.test(slugOuId) ? { id: Number(slugOuId) } : { slug: slugOuId };
  const trabalho = await Trabalho.findOne({
    where: { ...where, ...PUBLICADO },
    attributes: { exclude: CAMPOS_INTERNOS },
    include: includesDetalhe(),
  });
  if (!trabalho) throw AppError.notFound('Trabalho não encontrado ou não está disponível.');

  // Estatística de visualizações (funcionalidade adicional recomendada).
  await Trabalho.increment('visualizacoes', { where: { id: trabalho.id }, silent: true });

  const relacionadosRaw = await Trabalho.findAll({
    where: { ...PUBLICADO, area_id: trabalho.area_id, id: { [Op.ne]: trabalho.id } },
    attributes: { exclude: CAMPOS_INTERNOS },
    include: includesCard(),
    order: [['destaque', 'DESC'], ['visualizacoes', 'DESC']],
    limit: 3,
  });

  // Devolve o contador já com a visualização atual.
  const detalhe = formatarDetalhe(trabalho);
  detalhe.visualizacoes += 1;
  detalhe.relacionados = await hidratarCards(relacionadosRaw);
  return detalhe;
}

// Grava a mensagem do formulário e devolve apenas o id.
export async function registrarContato(dados) {
  const contato = await Contato.create({
    nome: dados.nome,
    email: dados.email,
    assunto: dados.assunto,
    mensagem: dados.mensagem,
    consentimento_lgpd: dados.consentimento_lgpd === true || dados.consentimento_lgpd === 'true',
  });
  return { id: contato.id };
}
