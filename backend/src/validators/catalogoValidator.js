/** Regras de validação dos cadastros auxiliares. */
import { body } from 'express-validator';

// Regras reaproveitadas: nome obrigatório e campos que aceitam nulo.
const nome = (max = 120) =>
  body('nome').trim().isLength({ min: 2, max }).withMessage(`O nome deve ter entre 2 e ${max} caracteres.`);

const opcional = (campo) => body(campo).optional({ values: 'null' });

// Áreas e subáreas.
export const areaRules = [
  nome(),
  opcional('descricao').isString().isLength({ max: 2000 }).withMessage('Descrição muito longa.'),
  opcional('cor').matches(/^#[0-9a-fA-F]{6}$/).withMessage('Cor deve estar no formato #RRGGBB.'),
  opcional('icone').isString().isLength({ max: 60 }).withMessage('Ícone inválido.'),
];

export const subareaRules = [nome(), body('area_id').isInt({ min: 1 }).withMessage('Selecione a área.').toInt()];

// Edições: o término não pode ser anterior ao início.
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

// E-mail opcional.
const email = () =>
  body('email').optional({ values: 'falsy' }).trim().isEmail().withMessage('E-mail inválido.');

// Instituições e cursos.
export const instituicaoRules = [
  nome(180),
  opcional('sigla').isString().isLength({ max: 30 }).withMessage('Sigla muito longa.'),
  opcional('cidade').isString().isLength({ max: 120 }),
  opcional('estado').isAlpha().isLength({ min: 2, max: 2 }).withMessage('UF deve ter 2 letras.'),
  body('site').optional({ values: 'falsy' }).isURL().withMessage('URL do site inválida.'),
];

export const cursoRules = [
  nome(160),
  body('instituicao_id').isInt({ min: 1 }).withMessage('Selecione a instituição.').toInt(),
  opcional('nivel').isIn(['tecnico', 'graduacao', 'pos_graduacao', 'livre']).withMessage('Nível inválido.'),
];

// Autores, orientadores e palavras-chave.
export const autorRules = [
  nome(160),
  email(),
  opcional('curso_id').isInt({ min: 1 }).withMessage('Curso inválido.').toInt(),
];

export const orientadorRules = [
  nome(160),
  email(),
  opcional('titulacao')
    .isIn(['especialista', 'mestre', 'doutor', 'pos_doutor', 'outro'])
    .withMessage('Titulação inválida.'),
  opcional('instituicao_id').isInt({ min: 1 }).withMessage('Instituição inválida.').toInt(),
];

export const palavraChaveRules = [
  body('termo').trim().isLength({ min: 2, max: 80 }).withMessage('O termo deve ter entre 2 e 80 caracteres.'),
];

// Mensagens: somente a marcação de leitura.
export const contatoPatchRules = [body('lida').isBoolean().withMessage('Informe se a mensagem foi lida.').toBoolean()];
