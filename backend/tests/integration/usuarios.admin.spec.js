/** Testes do gerenciamento de usuários. */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { api, BASE, tokenDe, bearer, CREDENCIAIS } from '../helpers.js';
import { Usuario } from '../../src/models/index.js';

let admin;
const EMAIL = 'novo.editor.teste@senac.br';

// Prepara os dados antes dos casos.
beforeAll(async () => {
  admin = await tokenDe('admin');
});

// Limpa o que os casos criaram.
afterAll(async () => {
  await Usuario.destroy({ where: { email: EMAIL } });
});

const req = () => ({
  post: (url, body) => api().post(`${BASE}/admin${url}`).set(bearer(admin)).send(body),
  put: (url, body) => api().put(`${BASE}/admin${url}`).set(bearer(admin)).send(body),
  del: (url) => api().delete(`${BASE}/admin${url}`).set(bearer(admin)),
});

const login = (senha) => api().post(`${BASE}/sessoes`).send({ email: EMAIL, senha });

// Grupo de casos relacionados.
describe('Gerenciamento de usuários (perfil Administrador)', () => {
  let id;

  it('cria editor com senha forte e o novo usuário consegue entrar', async () => {
    const res = await req().post('/usuarios', {
      nome: 'Novo Editor',
      email: EMAIL.toUpperCase(),
      senha: 'Senha1234',
      papel: 'editor',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.email).toBe(EMAIL);
    expect(res.body.data).not.toHaveProperty('senha_hash');
    id = res.body.data.id;

    expect((await login('Senha1234')).status).toBe(201);
  });

  it('recusa e-mail duplicado (409) e senha fraca (422)', async () => {
    const duplicado = await req().post('/usuarios', { nome: 'Duplicado', email: EMAIL, senha: 'Senha1234', papel: 'editor' });
    const fraca = await req().post('/usuarios', { nome: 'Fraca', email: 'fraca@senac.br', senha: 'abcdefgh', papel: 'editor' });
    expect(duplicado.status).toBe(409);
    expect(fraca.status).toBe(422);
  });

  it('edita sem alterar a senha quando ela não é enviada', async () => {
    const res = await req().put(`/usuarios/${id}`, { nome: 'Editor Renomeado', email: EMAIL, papel: 'editor' });
    expect(res.status).toBe(200);
    expect((await login('Senha1234')).status).toBe(201);
  });

  it('redefine a senha de outro usuário', async () => {
    await req().put(`/usuarios/${id}`, { nome: 'Editor Renomeado', email: EMAIL, papel: 'editor', senha: 'Redefinida99' });
    expect((await login('Redefinida99')).status).toBe(201);
    expect((await login('Senha1234')).status).toBe(401);
  });

  it('desativa usuário, que perde o acesso', async () => {
    await req().put(`/usuarios/${id}`, { nome: 'Editor Renomeado', email: EMAIL, papel: 'editor', ativo: false });
    expect((await login('Redefinida99')).status).toBe(403);
  });

  it('impede o administrador de rebaixar, desativar ou excluir a si mesmo', async () => {
    const eu = await Usuario.findOne({ where: { email: CREDENCIAIS.admin.email } });
    const rebaixar = await req().put(`/usuarios/${eu.id}`, { nome: eu.nome, email: eu.email, papel: 'editor' });
    const desativar = await req().put(`/usuarios/${eu.id}`, { nome: eu.nome, email: eu.email, papel: 'admin', ativo: false });
    const excluir = await req().del(`/usuarios/${eu.id}`);
    expect([rebaixar.status, desativar.status, excluir.status]).toEqual([422, 422, 422]);
  });

  it('exclui outro usuário (204)', async () => {
    expect((await req().del(`/usuarios/${id}`)).status).toBe(204);
  });
});
