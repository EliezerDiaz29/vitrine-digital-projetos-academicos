/** Números exibidos no painel administrativo. */
import { sequelize, Trabalho, Area, Edicao, Usuario, Autor, Orientador, Contato } from '../models/index.js';
import { includesCard, hidratarCards } from './trabalhoQueryService.js';

// Conta trabalhos agrupados por uma coluna.
const contarPor = async (coluna, where = {}) => {
  const linhas = await Trabalho.findAll({
    where,
    attributes: [coluna, [sequelize.fn('COUNT', sequelize.col('id')), 'total']],
    group: [coluna],
    raw: true,
  });
  return Object.fromEntries(linhas.map((l) => [l[coluna], Number(l.total)]));
};

/** Indicadores do painel administrativo (RF41). */
export async function indicadores() {
  // Todas as consultas rodam em paralelo.
  const [porSituacao, porArea, porEdicao, areas, edicoes, totais, maisVistosRaw, recentesRaw] = await Promise.all([
    contarPor('situacao'),
    contarPor('area_id', { situacao: 'publicado' }),
    contarPor('edicao_id'),
    Area.findAll({ attributes: ['id', 'nome', 'cor'], order: [['nome', 'ASC']] }),
    Edicao.findAll({ attributes: ['id', 'nome', 'ano', 'ativa'], order: [['ano', 'DESC']] }),
    Promise.all([
      Trabalho.count(),
      Autor.count(),
      Orientador.count(),
      Usuario.count(),
      Contato.count({ where: { lida: false } }),
      Trabalho.sum('visualizacoes'),
    ]),
    Trabalho.findAll({
      where: { situacao: 'publicado' },
      include: includesCard(),
      order: [['visualizacoes', 'DESC']],
      limit: 5,
    }),
    Trabalho.findAll({ include: includesCard(), order: [['updated_at', 'DESC']], limit: 5 }),
  ]);

  const [totalTrabalhos, totalAutores, totalOrientadores, totalUsuarios, mensagensNaoLidas, totalVisualizacoes] = totais;

  // Formato consumido pelos cartões e gráficos do painel.
  return {
    totais: {
      trabalhos: totalTrabalhos,
      publicados: porSituacao.publicado || 0,
      rascunhos: porSituacao.rascunho || 0,
      arquivados: porSituacao.arquivado || 0,
      autores: totalAutores,
      orientadores: totalOrientadores,
      usuarios: totalUsuarios,
      mensagensNaoLidas,
      visualizacoes: Number(totalVisualizacoes || 0),
    },
    porArea: areas.map((a) => ({ id: a.id, nome: a.nome, cor: a.cor, total: porArea[a.id] || 0 })),
    porEdicao: edicoes.map((e) => ({ id: e.id, nome: e.nome, ano: e.ano, ativa: e.ativa, total: porEdicao[e.id] || 0 })),
    maisVistos: await hidratarCards(maisVistosRaw),
    atualizadosRecentemente: await hidratarCards(recentesRaw),
  };
}
