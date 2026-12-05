/** Montagem das consultas de trabalhos, compartilhada entre a área pública e a administrativa. */
import { Op } from 'sequelize';
import {
  sequelize,
  Trabalho,
  Area,
  Edicao,
  Instituicao,
  Curso,
  Subarea,
  Arquivo,
  TrabalhoAutor,
  Autor,
} from '../models/index.js';

// Escapa o termo antes de usá-lo em SQL literal e identifica valores numéricos.
const like = (value) => sequelize.escape(`%${String(value).trim()}%`);
const isNumeric = (value) => /^\d+$/.test(String(value));

/** Subconsulta: trabalhos com algum autor cujo nome contém o termo (RF13). */
const porAutor = (termo) =>
  sequelize.literal(
    `(SELECT ta.trabalho_id FROM trabalho_autores ta JOIN autores a ON a.id = ta.autor_id WHERE a.nome LIKE ${like(termo)})`,
  );

/** Converte "1,2,3" (ou uma lista) em ids numéricos válidos e sem repetição. */
export const listaDeIds = (valor) => [
  ...new Set(
    []
      .concat(valor ?? [])
      .join(',')
      .split(',')
      .map((v) => v.trim())
      .filter(isNumeric)
      .map(Number),
  ),
];

/** Subconsulta: trabalhos assinados por qualquer um dos autores escolhidos (os ids já chegam validados). */
const porAutorIds = (ids) =>
  sequelize.literal(`(SELECT ta.trabalho_id FROM trabalho_autores ta WHERE ta.autor_id IN (${ids.join(',')}))`);

/** Subconsulta: trabalhos com alguma palavra-chave que contém o termo (RF15). */
const porPalavra = (termo) =>
  sequelize.literal(
    `(SELECT tp.trabalho_id FROM trabalho_palavras tp JOIN palavras_chave p ON p.id = tp.palavra_chave_id WHERE p.termo LIKE ${like(termo)})`,
  );

/** Subconsulta: trabalhos com algum orientador cujo nome contém o termo. */
const porOrientador = (termo) =>
  sequelize.literal(
    `(SELECT tor.trabalho_id FROM trabalho_orientadores tor JOIN orientadores o ON o.id = tor.orientador_id WHERE o.nome LIKE ${like(termo)})`,
  );

// Subconsultas por nome ou sigla da instituição e por nome do curso.
const porInstituicao = (termo) =>
  sequelize.literal(`(SELECT i.id FROM instituicoes i WHERE i.nome LIKE ${like(termo)} OR i.sigla LIKE ${like(termo)})`);

const porCurso = (termo) => sequelize.literal(`(SELECT c.id FROM cursos c WHERE c.nome LIKE ${like(termo)})`);

/** Resolve um parâmetro que pode ser id numérico ou slug. */
async function resolveId(Model, value) {
  if (value === undefined || value === null || value === '') return undefined;
  if (isNumeric(value)) return Number(value);
  const registro = await Model.findOne({ where: { slug: String(value) }, attributes: ['id'] });
  return registro ? registro.id : -1; // -1 significa nenhum resultado
}

/** Retorna a edição ativa (ou a mais recente, se nenhuma estiver marcada). */
export async function edicaoAtual() {
  return (
    (await Edicao.findOne({ where: { ativa: true }, order: [['ano', 'DESC']] })) ||
    Edicao.findOne({ order: [['ano', 'DESC'], ['id', 'DESC']] })
  );
}

/**
 * Monta o WHERE da listagem a partir dos filtros da query string.
 * `publico` = true força somente trabalhos publicados (RN07, RN08, RN12).
 * `ignorarArea` permite calcular a contagem por área com os demais filtros.
 */
export async function montarFiltros(query, { publico = true, ignorarArea = false } = {}) {
  const and = [];

  // A área pública força "publicado"; o painel pode filtrar qualquer situação.
  if (publico) {
    and.push({ situacao: 'publicado' });
  } else if (query.situacao) {
    and.push({ situacao: query.situacao });
  }

  // Edição e área aceitam id ou slug.
  const edicaoId = await resolveId(Edicao, query.edicao);
  if (edicaoId !== undefined) and.push({ edicao_id: edicaoId });

  if (!ignorarArea) {
    const areaId = await resolveId(Area, query.area);
    if (areaId !== undefined) and.push({ area_id: areaId });
  }

  if (query.subarea && isNumeric(query.subarea)) and.push({ subarea_id: Number(query.subarea) });

  // Filtros específicos, combinados entre si com E.
  if (query.titulo) and.push({ titulo: { [Op.like]: `%${query.titulo.trim()}%` } });
  if (query.autor) and.push({ id: { [Op.in]: porAutor(query.autor) } });
  const autorIds = listaDeIds(query.autores);
  if (autorIds.length) and.push({ id: { [Op.in]: porAutorIds(autorIds) } });
  if (query.orientador) and.push({ id: { [Op.in]: porOrientador(query.orientador) } });
  if (query.palavra) and.push({ id: { [Op.in]: porPalavra(query.palavra) } });

  if (query.instituicao) {
    and.push(
      isNumeric(query.instituicao)
        ? { instituicao_id: Number(query.instituicao) }
        : { instituicao_id: { [Op.in]: porInstituicao(query.instituicao) } },
    );
  }

  if (query.curso) {
    and.push(
      isNumeric(query.curso)
        ? { curso_id: Number(query.curso) }
        : { curso_id: { [Op.in]: porCurso(query.curso) } },
    );
  }

  if (query.ano && isNumeric(query.ano)) and.push({ ano: Number(query.ano) });
  if (query.destaque === 'true') and.push({ destaque: true });

  // Busca geral: título, resumo, autor, palavra-chave, instituição ou curso.
  if (query.q && query.q.trim()) {
    const termo = query.q.trim();
    and.push({
      [Op.or]: [
        { titulo: { [Op.like]: `%${termo}%` } },
        { resumo: { [Op.like]: `%${termo}%` } },
        { unidade_curricular: { [Op.like]: `%${termo}%` } },
        { id: { [Op.in]: porAutor(termo) } },
        { id: { [Op.in]: porPalavra(termo) } },
        { id: { [Op.in]: porOrientador(termo) } },
        { instituicao_id: { [Op.in]: porInstituicao(termo) } },
        { curso_id: { [Op.in]: porCurso(termo) } },
      ],
    });
  }

  return and.length ? { [Op.and]: and } : {};
}

// Opções de ordenação aceitas em ?ordenar=.
export const ORDENACOES = {
  recentes: [['publicado_em', 'DESC'], ['id', 'DESC']],
  antigos: [['publicado_em', 'ASC'], ['id', 'ASC']],
  titulo: [['titulo', 'ASC']],
  populares: [['visualizacoes', 'DESC'], ['id', 'DESC']],
};

/** Includes "leves" usados nos cards da vitrine. */
export const includesCard = () => [
  { model: Area, as: 'area', attributes: ['id', 'nome', 'slug', 'cor', 'icone'] },
  { model: Subarea, as: 'subarea', attributes: ['id', 'nome'] },
  { model: Edicao, as: 'edicao', attributes: ['id', 'nome', 'slug', 'ano'] },
  { model: Instituicao, as: 'instituicao', attributes: ['id', 'nome', 'sigla', 'cidade', 'estado'] },
  { model: Curso, as: 'curso', attributes: ['id', 'nome'] },
];

/**
 * Completa uma lista de trabalhos com autores (em ordem) e imagem de capa,
 * usando apenas duas consultas extras (evita N+1).
 */
export async function hidratarCards(trabalhos) {
  if (!trabalhos.length) return [];
  const ids = trabalhos.map((t) => t.id);

  const [vinculos, imagens] = await Promise.all([
    TrabalhoAutor.findAll({
      where: { trabalho_id: ids },
      include: [{ model: Autor, as: 'autor', attributes: ['id', 'nome'] }],
      order: [['ordem', 'ASC']],
    }),
    Arquivo.findAll({
      where: { trabalho_id: ids, tipo: 'imagem' },
      order: [['ordem', 'ASC'], ['id', 'ASC']],
    }),
  ]);

  return trabalhos.map((trabalho) => {
    const json = trabalho.toJSON();
    json.autores = vinculos.filter((v) => v.trabalho_id === trabalho.id).map((v) => v.autor);
    const capa = imagens.find((img) => img.trabalho_id === trabalho.id);
    json.capa = capa
      ? { url: capa.url, miniatura_url: capa.miniatura_url, texto_alternativo: capa.texto_alternativo || trabalho.titulo }
      : null;
    return json;
  });
}

/** Contagem de trabalhos por área para um WHERE (RF10, RN13). */
export async function contarPorArea(where) {
  const linhas = await Trabalho.findAll({
    where,
    attributes: ['area_id', [sequelize.fn('COUNT', sequelize.col('id')), 'total']],
    group: ['area_id'],
    raw: true,
  });
  return Object.fromEntries(linhas.map((l) => [l.area_id, Number(l.total)]));
}
