import { sequelize, Trabalho, Area, Edicao, Instituicao, Curso } from '../models/index.js';
import {
  montarFiltros,
  includesCard,
  hidratarCards,
  contarPorArea,
  edicaoAtual,
  ORDENACOES,
} from './trabalhoQueryService.js';
import { parsePagination, paginationMeta } from '../utils/pagination.js';

const PUBLICADO = { situacao: 'publicado' };

/** Áreas com a quantidade de trabalhos publicados (opcionalmente por edição). */
export async function areasComContagem(edicaoId) {
  const where = edicaoId ? { ...PUBLICADO, edicao_id: edicaoId } : PUBLICADO;
  const [areas, contagem] = await Promise.all([
    Area.findAll({ order: [['nome', 'ASC']], include: ['subareas'] }),
    contarPorArea(where),
  ]);
  return areas.map((area) => ({ ...area.toJSON(), total: contagem[area.id] || 0 }));
}

export async function dadosHome() {
  const edicao = await edicaoAtual();
  const whereEdicao = edicao ? { ...PUBLICADO, edicao_id: edicao.id } : PUBLICADO;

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
        include: includesCard(),
        order: ORDENACOES.recentes,
        limit: 6,
      }),
      Trabalho.findAll({ where: PUBLICADO, include: includesCard(), order: ORDENACOES.recentes, limit: 4 }),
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

export async function listarTrabalhosPublicos(query) {
  const paginacao = parsePagination(query);
  const ordem = ORDENACOES[query.ordenar] || ORDENACOES.recentes;

  const [where, whereSemArea] = await Promise.all([
    montarFiltros(query, { publico: true }),
    montarFiltros(query, { publico: true, ignorarArea: true }),
  ]);

  const [{ rows, count }, contagemAreas] = await Promise.all([
    Trabalho.findAndCountAll({
      where,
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
