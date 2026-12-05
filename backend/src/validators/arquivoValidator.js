import { body, param } from 'express-validator';

export const arquivoIdParam = [param('arquivoId').isInt({ min: 1 }).withMessage('Arquivo inválido.').toInt()];

export const arquivoUploadRules = [
  body('legenda').optional({ values: 'falsy' }).trim().isLength({ max: 255 }).withMessage('Legenda muito longa.'),
  body('texto_alternativo')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 255 })
    .withMessage('Texto alternativo muito longo.'),
];

export const arquivoPatchRules = [
  ...arquivoUploadRules,
  body('ordem').optional().isInt({ min: 0, max: 1000 }).withMessage('Ordem inválida.').toInt(),
];
