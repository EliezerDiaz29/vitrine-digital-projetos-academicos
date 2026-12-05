/** Regras de validação dos usuários. */
import { body } from 'express-validator';

// Política de senha.
const senha = (campo) =>
  campo
    .isLength({ min: 8 })
    .withMessage('A senha deve ter ao menos 8 caracteres.')
    .matches(/[A-Za-z]/)
    .withMessage('A senha deve conter letras.')
    .matches(/\d/)
    .withMessage('A senha deve conter números.');

// Campos comuns ao cadastro e à edição.
const base = [
  body('nome').trim().isLength({ min: 3, max: 120 }).withMessage('O nome deve ter entre 3 e 120 caracteres.'),
  body('email').trim().isEmail().withMessage('E-mail inválido.'),
  body('papel').isIn(['admin', 'editor']).withMessage('Perfil inválido.'),
  body('ativo').optional().isBoolean().toBoolean(),
];

// A senha é obrigatória só no cadastro.
export const usuarioCreateRules = [...base, senha(body('senha'))];
export const usuarioUpdateRules = [...base, senha(body('senha').optional({ values: 'falsy' }))];
