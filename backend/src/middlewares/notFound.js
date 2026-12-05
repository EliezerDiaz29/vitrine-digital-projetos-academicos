/** Transforma qualquer rota inexistente em um erro 404 padronizado. */
import AppError from '../utils/AppError.js';

// Encaminha o erro para o tratador central.
export default function notFound(req, res, next) {
  next(AppError.notFound(`Rota ${req.method} ${req.originalUrl} não encontrada.`));
}
