import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export function gerarToken(usuario) {
  return jwt.sign({ sub: usuario.id, papel: usuario.papel }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
}

export function verificarToken(token) {
  return jwt.verify(token, env.jwt.secret);
}
