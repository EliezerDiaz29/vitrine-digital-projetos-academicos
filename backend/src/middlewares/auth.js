import { Usuario } from '../models/index.js';
import AppError from '../utils/AppError.js';
import { verificarToken } from '../utils/jwt.js';

/** Exige um token JWT válido no cabeçalho Authorization (RNF04 / CA07). */
export async function autenticar(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(AppError.unauthorized('Token de acesso não informado.'));
  }

  let payload;
  try {
    payload = verificarToken(token);
  } catch (error) {
    const message =
      error.name === 'TokenExpiredError' ? 'Sessão expirada. Faça login novamente.' : 'Token inválido.';
    return next(AppError.unauthorized(message));
  }

  const usuario = await Usuario.findByPk(payload.sub);
  if (!usuario || !usuario.ativo) {
    return next(AppError.unauthorized('Usuário inexistente ou inativo.'));
  }

  req.usuario = usuario;
  return next();
}

/** Restringe a rota aos papéis informados (ex.: autorizar('admin')). */
export function autorizar(...papeis) {
  return (req, res, next) => {
    if (!req.usuario) return next(AppError.unauthorized());
    if (!papeis.includes(req.usuario.papel)) return next(AppError.forbidden());
    return next();
  };
}
