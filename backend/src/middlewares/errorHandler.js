import multer from 'multer';
import {
  ValidationError,
  UniqueConstraintError,
  ForeignKeyConstraintError,
} from 'sequelize';
import AppError from '../utils/AppError.js';
import env from '../config/env.js';

/**
 * Tratamento centralizado de erros (RNF13): o cliente recebe apenas
 * mensagens amigáveis; detalhes técnicos ficam somente no log do servidor.
 */
// eslint-disable-next-line no-unused-vars
export default function errorHandler(err, req, res, next) {
  // Erros previstos pela própria aplicação.
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      message: err.message,
      ...(err.details ? { errors: err.details } : {}),
    });
  }

  // Valor duplicado em coluna única.
  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({
      message: 'Já existe um registro com esses dados.',
      errors: err.errors?.map((e) => ({ field: e.path, message: 'Valor já cadastrado.' })),
    });
  }

  // Tentativa de excluir algo ainda em uso.
  if (err instanceof ForeignKeyConstraintError) {
    return res.status(409).json({
      message: 'Operação não permitida: o registro está relacionado a outros dados.',
    });
  }

  // Validação dos models.
  if (err instanceof ValidationError) {
    return res.status(422).json({
      message: 'Dados inválidos.',
      errors: err.errors?.map((e) => ({ field: e.path, message: e.message })),
    });
  }

  // Problemas no envio de arquivos.
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Arquivo excede o tamanho máximo de ${env.upload.maxSizeMb} MB.`
        : 'Falha no envio do arquivo.';
    return res.status(400).json({ message });
  }

  // Corpo que não é um JSON válido.
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'JSON inválido no corpo da requisição.' });
  }

  // Qualquer outro erro é inesperado: registra no servidor e responde sem detalhes.
  if (!env.isTest) {
    console.error('[erro não tratado]', err);
  }

  return res.status(500).json({ message: 'Erro interno do servidor. Tente novamente mais tarde.' });
}
