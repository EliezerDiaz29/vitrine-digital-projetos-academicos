/** Autenticação por token JWT e autorização por papel. */
import { Usuario } from '../models/index.js';
import AppError from '../utils/AppError.js';
import { verificarToken } from '../utils/jwt.js';

/** Exige um token JWT válido no cabeçalho Authorization (RNF04 / CA07). */
export async function autenticar(req, res, next) {
  // O cabeçalho esperado é "Authorization: Bearer <token>".
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(AppError.unauthorized('Token de acesso não informado.'));
  }

  // Valida assinatura e prazo do token.
  let payload;
  try {
    payload = verificarToken(token);
  } catch (error) {
    const message =
      error.name === 'TokenExpiredError' ? 'Sessão expirada. Faça login novamente.' : 'Token inválido.';
    return next(AppError.unauthorized(message));
  }

  // Consulta o banco para barrar usuários removidos ou desativados.
  const usuario = await Usuario.findByPk(payload.sub);
  if (!usuario || !usuario.ativo) {
    return next(AppError.unauthorized('Usuário inexistente ou inativo.'));
  }

  req.usuario = usuario;
  req.sessao = payload;
  return next();
}

/** Restringe a rota aos papéis informados (ex.: autorizar('admin')). */
// Segunda barreira: confere o papel do usuário já autenticado.
export function autorizar(...papeis) {
  return (req, res, next) => {
    if (!req.usuario) return next(AppError.unauthorized());
    if (!papeis.includes(req.usuario.papel)) return next(AppError.forbidden());
    return next();
  };
}
