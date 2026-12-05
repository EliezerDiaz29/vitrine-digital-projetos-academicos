import AppError from '../utils/AppError.js';

export default function notFound(req, res, next) {
  next(AppError.notFound(`Rota ${req.method} ${req.originalUrl} não encontrada.`));
}
