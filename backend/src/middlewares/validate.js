import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

/**
 * Executa as regras do express-validator e responde 422 com a lista
 * de campos inválidos (RNF07).
 */
export default function validate(rules) {
  return [
    ...rules,
    // Último passo da cadeia: reúne as falhas, uma por campo.
    (req, res, next) => {
      const result = validationResult(req);
      if (result.isEmpty()) return next();
      const errors = result.array({ onlyFirstError: true }).map((e) => ({
        field: e.path,
        message: e.msg,
      }));
      return next(AppError.unprocessable('Verifique os campos informados.', errors));
    },
  ];
}
