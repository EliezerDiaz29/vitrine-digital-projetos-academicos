/** Regras de negócio e persistência dos trabalhos na área administrativa. */
import {
  sequelize,
  Trabalho,
  Edicao,
  Area,
  Subarea,
  Curso,
  Autor,
  Orientador,
  PalavraChave,
  TrabalhoAutor,
  TrabalhoOrientador,
  Link,
  Usuario,
} from '../models/index.js';
import AppError from '../utils/AppError.js';
import { uniqueSlug } from '../utils/slugify.js';
import { parsePagination, paginationMeta } from '../utils/pagination.js';
import { montarFiltros, includesCard, hidratarCards, ORDENACOES } from './trabalhoQueryService.js';
import { includesDetalhe, formatarDetalhe } from './publicService.js';
import { removerPastaDoTrabalho } from './arquivoService.js';

// Quantidades máximas definidas pelas regras de negócio.
export const LIMITES = {
  MAX_AUTORES: 5, // RN04
  MAX_COLABORADORES: 3, // RN14
};

// Verifica se não há itens repetidos.
const unicos = (lista) => new Set(lista).size === lista.length;

/**
 * Valida as regras de negócio dos vínculos do trabalho.
 * Lança AppError 422 com a lista de violações.
 */
export function validarRegrasDeNegocio({ autores = [], orientadores = [] }) {
  const erros = [];

  // RN02 / RN04: ao menos um e no máximo cinco autores, sem repetição.
  if (!Array.isArray(autores) || autores.length < 1) {
    erros.push({ field: 'autores', message: 'O trabalho deve possuir pelo menos um autor.' });
  } else if (autores.length > LIMITES.MAX_AUTORES) {
    erros.push({ field: 'autores', message: `O trabalho pode ter no máximo ${LIMITES.MAX_AUTORES} autores.` });
  } else if (!unicos(autores.map(Number))) {
    erros.push({ field: 'autores', message: 'Há autores repetidos.' });
  }

  // RN14: exatamente um professor responsável e até três colaboradores.
  const responsaveis = orientadores.filter((o) => o.tipo === 'responsavel');
  const colaboradores = orientadores.filter((o) => o.tipo !== 'responsavel');
  if (responsaveis.length !== 1) {
    erros.push({ field: 'orientadores', message: 'O trabalho deve ter exatamente um professor responsável.' });
  }
  if (colaboradores.length > LIMITES.MAX_COLABORADORES) {
    erros.push({
      field: 'orientadores',
      message: `No máximo ${LIMITES.MAX_COLABORADORES} professores colaboradores são permitidos.`,
    });
  }
  if (!unicos(orientadores.map((o) => Number(o.id)))) {
    erros.push({ field: 'orientadores', message: 'Há orientadores repetidos.' });
  }

  if (erros.length) throw AppError.unprocessable('O trabalho não atende às regras de negócio.', erros);
}

/** Confere se as chaves estrangeiras informadas existem. */
async function validarReferencias(dados, transaction) {
  const erros = [];
  const [edicao, area, curso] = await Promise.all([
    Edicao.findByPk(dados.edicao_id, { transaction }),
    Area.findByPk(dados.area_id, { transaction }),
    Curso.findByPk(dados.curso_id, { transaction }),
  ]);
  if (!edicao) erros.push({ field: 'edicao_id', message: 'Edição não encontrada.' });
  if (!area) erros.push({ field: 'area_id', message: 'Área do conhecimento não encontrada.' });
  if (!curso) erros.push({ field: 'curso_id', message: 'Curso não encontrado.' });

  if (dados.subarea_id) {
    const subarea = await Subarea.findByPk(dados.subarea_id, { transaction });
    if (!subarea || subarea.area_id !== Number(dados.area_id)) {
      erros.push({ field: 'subarea_id', message: 'Subárea inválida para a área selecionada.' });
    }
  }

  const autorIds = dados.autores.map(Number);
  const orientadorIds = dados.orientadores.map((o) => Number(o.id));
  const [qtdAutores, qtdOrientadores] = await Promise.all([
    Autor.count({ where: { id: autorIds }, transaction }),
    Orientador.count({ where: { id: orientadorIds }, transaction }),
  ]);
  if (qtdAutores !== new Set(autorIds).size) erros.push({ field: 'autores', message: 'Autor não encontrado.' });
  if (qtdOrientadores !== new Set(orientadorIds).size) {
    erros.push({ field: 'orientadores', message: 'Orientador não encontrado.' });
  }

  if (erros.length) throw AppError.unprocessable('Verifique os dados relacionados.', erros);
  return { curso };
}

// Regrava autores, orientadores, palavras-chave e links dentro da mesma transação.
async function sincronizarVinculos(trabalho, dados, transaction) {
  const trabalho_id = trabalho.id;

  // A posição na lista define a ordem de autoria.
  await TrabalhoAutor.destroy({ where: { trabalho_id }, transaction });
  await TrabalhoAutor.bulkCreate(
    dados.autores.map((autor_id, index) => ({ trabalho_id, autor_id: Number(autor_id), ordem: index + 1 })),
    { transaction },
  );

  await TrabalhoOrientador.destroy({ where: { trabalho_id }, transaction });
  await TrabalhoOrientador.bulkCreate(
    dados.orientadores.map((o) => ({
      trabalho_id,
      orientador_id: Number(o.id),
      tipo: o.tipo === 'responsavel' ? 'responsavel' : 'colaborador',
    })),
    { transaction },
  );

  // Palavras-chave chegam como texto e são criadas se ainda não existirem.
  const termos = [...new Set((dados.palavras_chave || []).map((t) => String(t).trim().toLowerCase()).filter(Boolean))];
  const palavras = [];
  for (const termo of termos) {
    // eslint-disable-next-line no-await-in-loop
    const [palavra] = await PalavraChave.findOrCreate({ where: { termo }, defaults: { termo }, transaction });
    palavras.push(palavra);
  }
  await trabalho.setPalavrasChave(palavras, { transaction });

  // Links só são substituídos quando o campo é enviado.
  if (Array.isArray(dados.links)) {
    await Link.destroy({ where: { trabalho_id }, transaction });
    await Link.bulkCreate(
      dados.links.map((l) => ({ trabalho_id, tipo: l.tipo || 'outro', titulo: l.titulo, url: l.url })),
      { transaction, validate: true },
    );
  }
}

// Converte o corpo da requisição nas colunas do trabalho.
const camposBasicos = (dados, curso) => ({
  titulo: dados.titulo.trim(),
  resumo: dados.resumo.trim(),
  unidade_curricular: dados.unidade_curricular?.trim() || null,
  ano: Number(dados.ano),
  situacao: dados.situacao || 'rascunho',
  destaque: Boolean(dados.destaque),
  video_url: dados.video_url?.trim() || null,
  edicao_id: Number(dados.edicao_id),
  area_id: Number(dados.area_id),
  subarea_id: dados.subarea_id ? Number(dados.subarea_id) : null,
  curso_id: Number(dados.curso_id),
  // A instituição é derivada do curso (RN01).
  instituicao_id: curso.instituicao_id,
});

// Detalhe completo, incluindo quem criou e quem editou.
export async function obterTrabalhoAdmin(id) {
  const trabalho = await Trabalho.findByPk(id, {
    include: [
      ...includesDetalhe(),
      { model: Usuario, as: 'criador', attributes: ['id', 'nome'] },
      { model: Usuario, as: 'editor', attributes: ['id', 'nome'] },
    ],
  });
  if (!trabalho) throw AppError.notFound('Trabalho não encontrado.');
  return formatarDetalhe(trabalho);
}

// Valida, grava em transação e devolve o registro completo (RF33).
export async function criarTrabalho(dados, usuario) {
  validarRegrasDeNegocio(dados);
  const id = await sequelize.transaction(async (transaction) => {
    const { curso } = await validarReferencias(dados, transaction);
    const trabalho = await Trabalho.create(
      {
        ...camposBasicos(dados, curso),
        slug: await uniqueSlug(Trabalho, dados.titulo),
        criado_por: usuario.id,
        atualizado_por: usuario.id,
      },
      { transaction },
    );
    await sincronizarVinculos(trabalho, dados, transaction);
    return trabalho.id;
  });
  return obterTrabalhoAdmin(id);
}

// Substitui os dados do trabalho; o slug muda junto com o título (RF34).
export async function atualizarTrabalho(id, dados, usuario) {
  const trabalho = await Trabalho.findByPk(id);
  if (!trabalho) throw AppError.notFound('Trabalho não encontrado.');
  validarRegrasDeNegocio(dados);

  await sequelize.transaction(async (transaction) => {
    const { curso } = await validarReferencias(dados, transaction);
    const campos = camposBasicos(dados, curso);
    if (campos.titulo !== trabalho.titulo) {
      campos.slug = await uniqueSlug(Trabalho, campos.titulo, { ignoreId: trabalho.id });
    }
    await trabalho.update({ ...campos, atualizado_por: usuario.id }, { transaction });
    await sincronizarVinculos(trabalho, dados, transaction);
  });
  return obterTrabalhoAdmin(id);
}

/** Atualização parcial (PATCH): situação (RF35) e/ou destaque. */
export async function atualizarParcial(id, dados, usuario) {
  const trabalho = await Trabalho.findByPk(id);
  if (!trabalho) throw AppError.notFound('Trabalho não encontrado.');
  const campos = {};
  if (dados.situacao !== undefined) campos.situacao = dados.situacao;
  if (dados.destaque !== undefined) campos.destaque = Boolean(dados.destaque);
  await trabalho.update({ ...campos, atualizado_por: usuario.id });
  return {
    id: trabalho.id,
    situacao: trabalho.situacao,
    destaque: trabalho.destaque,
    publicado_em: trabalho.publicado_em,
  };
}

// Remove o trabalho e a pasta de arquivos.
export async function excluirTrabalho(id) {
  const trabalho = await Trabalho.findByPk(id);
  if (!trabalho) throw AppError.notFound('Trabalho não encontrado.');
  await trabalho.destroy(); // vínculos, arquivos e links caem em cascata no banco
  await removerPastaDoTrabalho(trabalho.id);
  return trabalho;
}

// Listagem de todas as situações para a equipe.
export async function listarTrabalhosAdmin(query) {
  const paginacao = parsePagination(query, { defaultLimit: 10, maxLimit: 100 });
  const where = await montarFiltros(query, { publico: false });
  const { rows, count } = await Trabalho.findAndCountAll({
    where,
    include: includesCard(),
    order: ORDENACOES[query.ordenar] || [['updated_at', 'DESC']],
    limit: paginacao.limit,
    offset: paginacao.offset,
    distinct: true,
  });
  return { data: await hidratarCards(rows), meta: paginationMeta(count, paginacao) };
}
