/** Testes de permissão: o que administrador, editor e visitante podem acessar. */
import { describe, it, expect, beforeAll } from 'vitest';
import { api, BASE, tokenDe, bearer } from '../helpers.js';

const ROTAS_ADMIN = [
  ['get', '/admin/trabalhos'],
  ['get', '/admin/estatisticas'],
  ['get', '/admin/areas'],
  ['get', '/admin/usuarios'],
  ['get', '/admin/contatos'],
  ['post', '/admin/trabalhos'],
  ['delete', '/admin/trabalhos/1'],
];

// Grupo de casos relacionados.
describe('Área administrativa sem autenticação (CA07)', () => {
  it.each(ROTAS_ADMIN)('%s %s responde 401', async (metodo, rota) => {
    const res = await api()[metodo](`${BASE}${rota}`);
    expect(res.status).toBe(401);
  });
});

// Grupo de casos relacionados.
describe('Controle de acesso por perfil', () => {
  let editor;
  let admin;

  // Prepara os dados antes dos casos.
  beforeAll(async () => {
    editor = await tokenDe('editor');
    admin = await tokenDe('admin');
  });

  it('editor acessa trabalhos, estatísticas e listas de apoio', async () => {
    for (const rota of ['/admin/trabalhos', '/admin/estatisticas', '/admin/areas', '/admin/autores', '/admin/edicoes']) {
      // eslint-disable-next-line no-await-in-loop
      const res = await api().get(`${BASE}${rota}`).set(bearer(editor));
      expect(res.status, rota).toBe(200);
    }
  });

  it.each([
    ['get', '/admin/usuarios'],
    ['get', '/admin/contatos'],
    ['post', '/admin/areas'],
    ['post', '/admin/edicoes'],
    ['post', '/admin/instituicoes'],
    ['post', '/admin/cursos'],
    ['delete', '/admin/trabalhos/1'],
  ])('editor não pode %s %s (403)', async (metodo, rota) => {
    const res = await api()[metodo](`${BASE}${rota}`).set(bearer(editor)).send({});
    expect(res.status).toBe(403);
  });

  it('administrador acessa usuários e mensagens', async () => {
    const [usuarios, contatos] = await Promise.all([
      api().get(`${BASE}/admin/usuarios`).set(bearer(admin)),
      api().get(`${BASE}/admin/contatos`).set(bearer(admin)),
    ]);
    expect(usuarios.status).toBe(200);
    expect(contatos.status).toBe(200);
  });

  it('nunca expõe o hash da senha na listagem de usuários', async () => {
    const res = await api().get(`${BASE}/admin/usuarios`).set(bearer(admin));
    expect(res.body.data.length).toBeGreaterThan(0);
    res.body.data.forEach((u) => expect(u).not.toHaveProperty('senha_hash'));
  });
});
