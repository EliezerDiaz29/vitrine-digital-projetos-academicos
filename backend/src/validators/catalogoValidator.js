import { body } from 'express-validator';

const nome = (max = 120) =>
  body('nome').trim().isLength({ min: 2, max }).withMessage(`O nome deve ter entre 2 e ${max} caracteres.`);

const opcional = (campo) => body(campo).optional({ values: 'null' });

export const areaRules = [
  nome(),
  opcional('descricao').isString().isLength({ max: 2000 }).withMessage('Descrição muito longa.'),
  opcional('cor').matches(/^#[0-9a-fA-F]{6}$/).withMessage('Cor deve estar no formato #RRGGBB.'),
  opcional('icone').isString().isLength({ max: 60 }).withMessage('Ícone inválido.'),
];

export const subareaRules = [nome(), body('area_id').isInt({ min: 1 }).withMessage('Selecione a área.').toInt()];

export const edicaoRules = [
  nome(),
  body('ano').isInt({ min: 2000, max: 2100 }).withMessage('Ano inválido.').toInt(),
  opcional('tema').isString().isLength({ max: 200 }).withMessage('Tema muito longo.'),
  opcional('descricao').isString(),
  opcional('local').isString().isLength({ max: 160 }),
  opcional('data_inicio').isISO8601().withMessage('Data de início inválida.'),
  opcional('data_fim')
    .isISO8601()
    .withMessage('Data de término inválida.')
    .custom((fim, { req }) => !req.body.data_inicio || fim >= req.body.data_inicio)
    .withMessage('A data de término deve ser posterior à data de início.'),
  opcional('ativa').isBoolean().toBoolean(),
];
