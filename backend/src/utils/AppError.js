/**
 * Erro de aplicação "esperado" (regra de negócio, validação, permissão...).
 * A mensagem é segura para ser exibida ao cliente.
 */
export default class AppError extends Error {
  constructor(message, statusCode = 400, details = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }

  static badRequest(message = 'Requisição inválida.', details) {
    return new AppError(message, 400, details);
  }

  static unauthorized(message = 'Não autenticado.') {
    return new AppError(message, 401);
  }

  static forbidden(message = 'Você não tem permissão para realizar esta ação.') {
    return new AppError(message, 403);
  }

  static notFound(message = 'Recurso não encontrado.') {
    return new AppError(message, 404);
  }

  static conflict(message = 'Conflito com dados existentes.') {
    return new AppError(message, 409);
  }

  static unprocessable(message = 'Dados inválidos.', details) {
    return new AppError(message, 422, details);
  }
}
