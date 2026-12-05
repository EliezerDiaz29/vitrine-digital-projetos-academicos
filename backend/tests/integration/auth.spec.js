/** Testes de login, sessão, perfil e troca de senha. */
import { describe, it, expect, afterAll } from 'vitest';
import jwt from 'jsonwebtoken';
import { api, BASE, CREDENCIAIS, tokenDe, bearer } from '../helpers.js';
import { Usuario } from '../../src/models/index.js';
import env from '../../src/config/env.js';

// Grupo de casos relacionados.
describe('POST /sessoes (login)', () => {
  it('autentica com credenciais válidas e devolve token + usuário sem a senha', async () => {
    const res = await api().post(`${BASE}/sessoes`).send(CREDENCIAIS.admin);
    expect(res.status).toBe(201);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.usuario).toMatchObject({ email: 'admin@senac.br', papel: 'admin' });
    expect(res.body.data.usuario).not.toHaveProperty('senha_hash');
    expect(jwt.verify(res.body.data.token, env.jwt.secret)).toMatchObject({ papel: 'admin' });
  });

  it('aceita o e-mail com letras maiúsculas', async () => {
    const res = await api().post(`${BASE}/sessoes`).send({ ...CREDENCIAIS.editor, email: 'EDITOR@SENAC.BR' });
    expect(res.status).toBe(201);
    expect(res.body.data.usuario.papel).toBe('editor');
  });

  it('registra a data do último acesso', async () => {
    await api().post(`${BASE}/sessoes`).send(CREDENCIAIS.admin);
    const admin = await Usuario.findOne({ where: { email: CREDENCIAIS.admin.email } });
    expect(admin.ultimo_acesso).toBeInstanceOf(Date);
  });

  it('recusa senha incorreta com mensagem genérica (401)', async () => {
    const res = await api().post(`${BASE}/sessoes`).send({ email: 'admin@senac.br', senha: 'errada123' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('E-mail ou senha inválidos.');
  });

  it('usa a mesma mensagem para e-mail inexistente (não revela usuários)', async () => {
    const res = await api().post(`${BASE}/sessoes`).send({ email: 'ninguem@senac.br', senha: 'qualquer123' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('E-mail ou senha inválidos.');
  });

  it('bloqueia usuário inativo (403)', async () => {
    const res = await api().post(`${BASE}/sessoes`).send(CREDENCIAIS.inativo);
    expect(res.status).toBe(403);
  });

  it('valida os campos obrigatórios (422)', async () => {
    const res = await api().post(`${BASE}/sessoes`).send({ email: 'nao-e-email' });
    expect(res.status).toBe(422);
    expect(res.body.errors.map((e) => e.field)).toEqual(expect.arrayContaining(['email', 'senha']));
  });
});

// Grupo de casos relacionados.
describe('GET /perfil', () => {
  it('retorna o usuário autenticado', async () => {
    const res = await api().get(`${BASE}/perfil`).set(bearer(await tokenDe('editor')));
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ email: 'editor@senac.br', papel: 'editor' });
    expect(res.body.data).not.toHaveProperty('senha_hash');
  });

  it('exige token (401)', async () => {
    const res = await api().get(`${BASE}/perfil`);
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/Token de acesso não informado/);
  });

  it('recusa token com assinatura inválida (401)', async () => {
    const falso = jwt.sign({ sub: 1, papel: 'admin' }, 'outra-chave');
    const res = await api().get(`${BASE}/perfil`).set(bearer(falso));
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Token inválido.');
  });

  it('recusa token expirado (401)', async () => {
    const expirado = jwt.sign({ sub: 1, papel: 'admin' }, env.jwt.secret, { expiresIn: -10 });
    const res = await api().get(`${BASE}/perfil`).set(bearer(expirado));
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/expirada/);
  });

  it('recusa esquema de autorização diferente de Bearer', async () => {
    const res = await api().get(`${BASE}/perfil`).set('Authorization', `Basic ${await tokenDe()}`);
    expect(res.status).toBe(401);
  });

  it('recusa token de usuário inativo', async () => {
    const inativo = await Usuario.findOne({ where: { email: CREDENCIAIS.inativo.email } });
    const res = await api()
      .get(`${BASE}/perfil`)
      .set(bearer(jwt.sign({ sub: inativo.id, papel: 'editor' }, env.jwt.secret)));
    expect(res.status).toBe(401);
  });
});

// Grupo de casos relacionados.
describe('PATCH /perfil/senha', () => {
  const email = 'troca.senha@senac.br';

  // Limpa o que os casos criaram.
  afterAll(async () => {
    await Usuario.destroy({ where: { email } });
  });

  it('altera a senha quando a senha atual confere e permite novo login', async () => {
    const usuario = await Usuario.create({ nome: 'Troca Senha', email, senha: 'Antiga123', papel: 'editor' });
    const token = jwt.sign({ sub: usuario.id, papel: 'editor' }, env.jwt.secret);

    const res = await api()
      .patch(`${BASE}/perfil/senha`)
      .set(bearer(token))
      .send({ senhaAtual: 'Antiga123', novaSenha: 'NovaSenha456' });
    expect(res.status).toBe(204);

    const login = await api().post(`${BASE}/sessoes`).send({ email, senha: 'NovaSenha456' });
    expect(login.status).toBe(201);
  });

  it('recusa quando a senha atual está incorreta', async () => {
    const usuario = await Usuario.findOne({ where: { email } });
    const token = jwt.sign({ sub: usuario.id, papel: 'editor' }, env.jwt.secret);
    const res = await api()
      .patch(`${BASE}/perfil/senha`)
      .set(bearer(token))
      .send({ senhaAtual: 'errada', novaSenha: 'OutraSenha789' });
    expect(res.status).toBe(422);
  });

  it('exige senha forte (mínimo 8 caracteres, letras e números)', async () => {
    const res = await api()
      .patch(`${BASE}/perfil/senha`)
      .set(bearer(await tokenDe('admin')))
      .send({ senhaAtual: 'Admin@123', novaSenha: 'abc' });
    expect(res.status).toBe(422);
    expect(res.body.errors[0].field).toBe('novaSenha');
  });
});

// Grupo de casos relacionados.
describe('Armazenamento seguro de senhas (RNF05)', () => {
  it('salva somente o hash bcrypt, nunca a senha em texto puro', async () => {
    const admin = await Usuario.scope('comSenha').findOne({ where: { email: CREDENCIAIS.admin.email } });
    expect(admin.senha_hash).toMatch(/^\$2[aby]\$10\$/);
    expect(admin.senha_hash).not.toContain(CREDENCIAIS.admin.senha);
  });
});

// Grupo de casos relacionados.
describe('Atualização de senha pelo model', () => {
  const email = 'hash.update@senac.br';

  // Limpa o que os casos criaram.
  afterAll(async () => {
    await Usuario.destroy({ where: { email } });
  });

  it('gera novo hash ao atualizar a senha com update() e com save()', async () => {
    const usuario = await Usuario.create({ nome: 'Hash Update', email, senha: 'Primeira123', papel: 'editor' });

    await usuario.update({ senha: 'Segunda456' });
    let salvo = await Usuario.scope('comSenha').findByPk(usuario.id);
    expect(await salvo.verificarSenha('Segunda456')).toBe(true);

    salvo.senha = 'Terceira789';
    await salvo.save();
    salvo = await Usuario.scope('comSenha').findByPk(usuario.id);
    expect(await salvo.verificarSenha('Terceira789')).toBe(true);
    expect(await salvo.verificarSenha('Segunda456')).toBe(false);
  });

  it('não altera o hash quando outros campos são atualizados', async () => {
    const antes = await Usuario.scope('comSenha').findOne({ where: { email } });
    await antes.update({ nome: 'Hash Update Renomeado' });
    const depois = await Usuario.scope('comSenha').findOne({ where: { email } });
    expect(depois.senha_hash).toBe(antes.senha_hash);
  });
});

// Sessão curta, renovada enquanto há uso.
describe('Encerramento da sessão por inatividade', () => {
  const entrar = () => api().post(`${BASE}/sessoes`).send(CREDENCIAIS.admin);

  it('o token vale somente pelo período de inatividade', async () => {
    const { body } = await entrar();
    const { exp, iat } = jwt.decode(body.data.token);
    expect(body.data.inatividadeMinutos).toBe(env.session.idleMinutes);
    expect(exp - iat).toBe(env.session.idleMinutes * 60 + 60);
  });

  it('renova o token de quem está autenticado, mantendo o início da sessão', async () => {
    const { body } = await entrar();
    const res = await api().post(`${BASE}/sessoes/renovacao`).set(bearer(body.data.token));
    expect(res.status).toBe(201);
    expect(jwt.decode(res.body.data.token).inicio).toBe(jwt.decode(body.data.token).inicio);
  });

  it('não renova sem token nem depois da duração máxima', async () => {
    expect((await api().post(`${BASE}/sessoes/renovacao`)).status).toBe(401);
    const antigo = jwt.sign({ sub: 1, papel: 'admin', inicio: 1000 }, env.jwt.secret, { expiresIn: 60 });
    expect((await api().post(`${BASE}/sessoes/renovacao`).set(bearer(antigo))).status).toBe(401);
  });
});
