/** Funções de apoio aos testes de integração. */
import request from 'supertest';
import app from '../src/app.js';
import { Usuario } from '../src/models/index.js';
import { gerarToken } from '../src/utils/jwt.js';

// Cliente HTTP ligado à aplicação, sem abrir porta.
export const api = () => request(app);

export const BASE = '/api/v1';

/** Credenciais criadas pelo seeder de usuários. */
export const CREDENCIAIS = {
  admin: { email: 'admin@senac.br', senha: 'Admin@123' },
  editor: { email: 'editor@senac.br', senha: 'Editor@123' },
  inativo: { email: 'inativo@senac.br', senha: 'Inativo@123' },
};

/** Gera um token JWT válido para o usuário do seeder com o papel informado. */
export async function tokenDe(papel = 'admin') {
  const usuario = await Usuario.findOne({ where: { email: CREDENCIAIS[papel].email } });
  return gerarToken(usuario);
}

/** Cabeçalho Authorization pronto para o supertest. */
export const bearer = (token) => ({ Authorization: `Bearer ${token}` });

/** Sufixo único para evitar colisões entre execuções. */
export const unico = () => `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
