import { body } from 'express-validator';

export const loginRules = [
  body('email').trim().notEmpty().withMessage('Informe o e-mail.').bail().isEmail().withMessage('E-mail inválido.'),
  body('senha').notEmpty().withMessage('Informe a senha.'),
];

export const alterarSenhaRules = [
  body('senhaAtual').notEmpty().withMessage('Informe a senha atual.'),
  body('novaSenha')
    .isLength({ min: 8 })
    .withMessage('A nova senha deve ter ao menos 8 caracteres.')
    .matches(/[A-Za-z]/)
    .withMessage('A nova senha deve conter letras.')
    .matches(/\d/)
    .withMessage('A nova senha deve conter números.'),
];
