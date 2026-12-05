/** Regras do formulário público de contato. */
import { body } from 'express-validator';

// O envio exige o consentimento da LGPD.
export const contatoRules = [
  body('nome').trim().isLength({ min: 3, max: 120 }).withMessage('Informe seu nome (3 a 120 caracteres).'),
  body('email').trim().isEmail().withMessage('Informe um e-mail válido.').normalizeEmail({ gmail_remove_dots: false }),
  body('assunto').trim().isLength({ min: 3, max: 160 }).withMessage('Informe o assunto (3 a 160 caracteres).'),
  body('mensagem').trim().isLength({ min: 10, max: 5000 }).withMessage('A mensagem deve ter entre 10 e 5000 caracteres.'),
  body('consentimento_lgpd')
    .custom((value) => value === true || value === 'true')
    .withMessage('É necessário concordar com o tratamento dos dados (LGPD).'),
];
