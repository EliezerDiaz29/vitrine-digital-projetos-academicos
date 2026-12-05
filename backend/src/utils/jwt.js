/** Criação e conferência dos tokens de acesso. */
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

/** Folga para a diferença entre o relógio do navegador e a última renovação. */
const TOLERANCIA_SEGUNDOS = 60;

const UNIDADES = { s: 1, m: 60, h: 3600, d: 86400 };

/** Converte "1d", "8h", "30m" ou um número de segundos em segundos. */
export function emSegundos(valor) {
  const partes = /^(\d+)\s*([smhd])?$/.exec(String(valor).trim());
  return partes ? Number(partes[1]) * UNIDADES[partes[2] || 's'] : UNIDADES.d;
}

const agora = () => Math.floor(Date.now() / 1000);

/** Verdadeiro quando a sessão já atingiu a duração máxima (JWT_EXPIRES_IN), mesmo em uso. */
export const sessaoEsgotada = (inicio) => agora() - inicio >= emSegundos(env.jwt.expiresIn);

/**
 * O token vale pelo tempo de inatividade permitido e é renovado enquanto há uso.
 * "inicio" marca o login e limita a duração total da sessão.
 */
export function gerarToken(usuario, inicio = agora()) {
  const restante = inicio + emSegundos(env.jwt.expiresIn) - agora();
  const validade = Math.min(env.session.idleMinutes * 60 + TOLERANCIA_SEGUNDOS, restante);
  return jwt.sign({ sub: usuario.id, papel: usuario.papel, inicio }, env.jwt.secret, { expiresIn: validade });
}

// Lança erro quando o token é inválido ou expirou.
export function verificarToken(token) {
  return jwt.verify(token, env.jwt.secret);
}
