/** Regras de formato dos trabalhos; as regras de negócio ficam no serviço. */
import { body } from 'express-validator';
import { SITUACOES } from '../models/Trabalho.js';
import { TIPOS_LINK } from '../models/Link.js';

// Permite cadastrar até o ano seguinte.
const anoAtual = new Date().getFullYear();

// Cadastro e substituição completa.
export const trabalhoRules = [
  body('titulo').trim().isLength({ min: 5, max: 255 }).withMessage('O título deve ter entre 5 e 255 caracteres.'),
  body('resumo').trim().isLength({ min: 20 }).withMessage('O resumo deve ter ao menos 20 caracteres.'),
  body('unidade_curricular').optional({ values: 'falsy' }).trim().isLength({ max: 160 }),
  body('ano')
    .isInt({ min: 2000, max: anoAtual + 1 })
    .withMessage(`Ano inválido (2000 a ${anoAtual + 1}).`)
    .toInt(),
  body('situacao').optional().isIn(SITUACOES).withMessage('Situação inválida.'),
  body('destaque').optional().isBoolean().withMessage('Destaque deve ser verdadeiro ou falso.').toBoolean(),
  body('video_url').optional({ values: 'falsy' }).trim().isURL().withMessage('URL do vídeo inválida.'),
  body('edicao_id').isInt({ min: 1 }).withMessage('Selecione a edição.').toInt(),
  body('area_id').isInt({ min: 1 }).withMessage('Selecione a área do conhecimento.').toInt(),
  body('subarea_id').optional({ values: 'null' }).isInt({ min: 1 }).withMessage('Subárea inválida.').toInt(),
  body('curso_id').isInt({ min: 1 }).withMessage('Selecione o curso.').toInt(),
  body('autores').isArray({ min: 1 }).withMessage('Informe pelo menos um autor.'),
  body('autores.*').isInt({ min: 1 }).withMessage('Autor inválido.').toInt(),
  body('orientadores').isArray({ min: 1 }).withMessage('Informe o professor responsável.'),
  body('orientadores.*.id').isInt({ min: 1 }).withMessage('Orientador inválido.').toInt(),
  body('orientadores.*.tipo').isIn(['responsavel', 'colaborador']).withMessage('Tipo de orientador inválido.'),
  body('palavras_chave').optional().isArray({ max: 15 }).withMessage('Informe no máximo 15 palavras-chave.'),
  body('palavras_chave.*').isString().trim().isLength({ min: 2, max: 80 }).withMessage('Palavra-chave inválida.'),
  body('links').optional().isArray({ max: 10 }).withMessage('Informe no máximo 10 links.'),
  body('links.*.titulo').trim().isLength({ min: 2, max: 160 }).withMessage('Título do link inválido.'),
  body('links.*.url').trim().isURL().withMessage('URL do link inválida.'),
  body('links.*.tipo').optional().isIn(TIPOS_LINK).withMessage('Tipo de link inválido.'),
];

// Atualização parcial: situação e destaque.
export const patchTrabalhoRules = [
  body().custom((b) => b && (b.situacao !== undefined || b.destaque !== undefined)).withMessage('Informe "situacao" e/ou "destaque".'),
  body('situacao').optional().isIn(SITUACOES).withMessage('Situação inválida.'),
  body('destaque').optional().isBoolean().withMessage('Destaque deve ser verdadeiro ou falso.').toBoolean(),
];
