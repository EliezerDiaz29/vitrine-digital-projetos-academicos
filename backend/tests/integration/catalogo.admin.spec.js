/** Testes dos cadastros auxiliares da área administrativa. */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Op } from 'sequelize';
import { api, BASE, tokenDe, bearer, unico } from '../helpers.js';
import { Area, Edicao, Instituicao, Curso, Autor, Orientador, PalavraChave } from '../../src/models/index.js';

let admin;
let editor;
const sufixo = unico();

// Prepara os dados antes dos casos.
beforeAll(async () => {
  admin = await tokenDe('admin');
  editor = await tokenDe('editor');
});

// Limpa o que os casos criaram.
afterAll(async () => {
  const like = { [Op.like]: `%${sufixo}%` };
  await Autor.destroy({ where: { nome: like } });
  await Orientador.destroy({ where: { nome: like } });
  await PalavraChave.destroy({ where: { termo: like } });
  await Curso.destroy({ where: { nome: like } });
  await Instituicao.destroy({ where: { nome: like } });
  await Area.destroy({ where: { nome: like } });
  await Edicao.destroy({ where: { nome: like } });
});

const req = (token = admin) => ({
  get: (url) => api().get(`${BASE}/admin${url}`).set(bearer(token)),
  post: (url, body) => api().post(`${BASE}/admin${url}`).set(bearer(token)).send(body),
  put: (url, body) => api().put(`${BASE}/admin${url}`).set(bearer(token)).send(body),
  del: (url) => api().delete(`${BASE}/admin${url}`).set(bearer(token)),
});

// Grupo de casos relacionados.
describe('Áreas e subáreas (RF36)', () => {
  let areaId;

  it('cria área com slug e responde Location', async () => {
    const res = await req().post('/areas', { nome: `Área Teste ${sufixo}`, cor: '#123456', icone: 'Atom' });
    expect(res.status).toBe(201);
    expect(res.headers.location).toBe(`${BASE}/admin/areas/${res.body.data.id}`);
    expect(res.body.data.slug).toMatch(/^area-teste-/);
    expect(res.body.data.total_trabalhos).toBe(0);
    areaId = res.body.data.id;
  });

  it('não permite nomes de área duplicados (409)', async () => {
    const res = await req().post('/areas', { nome: `Área Teste ${sufixo}` });
    expect(res.status).toBe(409);
  });

  it('valida a cor no formato hexadecimal', async () => {
    const res = await req().post('/areas', { nome: 'Cor inválida', cor: 'azul' });
    expect(res.status).toBe(422);
  });

  it('cria, lista e exclui subárea vinculada', async () => {
    const criada = await req().post('/subareas', { nome: 'Subárea X', area_id: areaId });
    expect(criada.status).toBe(201);
    expect(criada.body.data.area.id).toBe(areaId);

    const area = await req().get(`/areas/${areaId}`);
    expect(area.body.data.subareas.map((s) => s.nome)).toContain('Subárea X');

    const filtradas = await req().get(`/subareas?area_id=${areaId}`);
    expect(filtradas.body.data).toHaveLength(1);

    expect((await req().del(`/subareas/${criada.body.data.id}`)).status).toBe(204);
  });

  it('atualiza a área e recalcula o slug', async () => {
    const res = await req().put(`/areas/${areaId}`, { nome: `Área Renomeada ${sufixo}`, cor: '#654321' });
    expect(res.status).toBe(200);
    expect(res.body.data.slug).toMatch(/^area-renomeada-/);
  });

  it('não exclui área que possui trabalhos (409)', async () => {
    const emUso = await Area.findOne({ where: { slug: 'tecnologia-da-informacao' } });
    const res = await req().del(`/areas/${emUso.id}`);
    expect(res.status).toBe(409);
  });

  it('exclui área sem trabalhos (204) e retorna 404 depois', async () => {
    expect((await req().del(`/areas/${areaId}`)).status).toBe(204);
    const res = await req().get(`/areas/${areaId}`);
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Área não encontrada.');
  });

  it('pesquisa áreas por nome (q)', async () => {
    const res = await req(editor).get('/areas?q=Gastronomia');
    expect(res.body.data.map((a) => a.nome)).toEqual(['Gastronomia e Hospitalidade']);
  });
});

// Grupo de casos relacionados.
describe('Edições (RF42, RF43, CA11)', () => {
  it('cadastra nova edição que fica disponível para associação de trabalhos', async () => {
    const res = await req().post('/edicoes', { nome: `Edição Teste ${sufixo}`, ano: 2027, tema: 'Futuro' });
    expect(res.status).toBe(201);
    const lista = await req(editor).get('/edicoes');
    expect(lista.body.data.map((e) => e.id)).toContain(res.body.data.id);
  });

  it('mantém somente uma edição ativa', async () => {
    const atualAntes = await Edicao.findOne({ where: { ativa: true } });
    const nova = await req().post('/edicoes', { nome: `Edição Ativa ${sufixo}`, ano: 2028, ativa: true });
    expect(nova.body.data.ativa).toBe(true);
    expect(await Edicao.count({ where: { ativa: true } })).toBe(1);

    // Restaura a edição ativa original para não afetar os demais testes.
    await req().put(`/edicoes/${atualAntes.id}`, { nome: atualAntes.nome, ano: atualAntes.ano, ativa: true });
    expect((await Edicao.findOne({ where: { ativa: true } })).id).toBe(atualAntes.id);
  });

  it('mantém o slug (links públicos) ao editar sem mudar o nome', async () => {
    const edicao = await Edicao.findOne({ where: { slug: 'mostra-2025' } });
    const res = await req().put(`/edicoes/${edicao.id}`, { nome: edicao.nome, ano: edicao.ano, tema: 'Tema atualizado' });
    expect(res.status).toBe(200);
    expect(res.body.data.slug).toBe('mostra-2025');
    expect(res.body.data.tema).toBe('Tema atualizado');
  });

  it('valida o período (término após início)', async () => {
    const res = await req().post('/edicoes', {
      nome: 'Período inválido',
      ano: 2027,
      data_inicio: '2027-05-10',
      data_fim: '2027-05-01',
    });
    expect(res.status).toBe(422);
  });

  it('informa a quantidade de trabalhos por edição', async () => {
    const res = await req().get('/edicoes');
    const e2026 = res.body.data.find((e) => e.ano === 2026);
    expect(e2026.total_trabalhos).toBeGreaterThan(0);
    expect(e2026.total_publicados).toBeLessThanOrEqual(e2026.total_trabalhos);
  });
});

// Grupo de casos relacionados.
describe('Instituições e cursos (RF37)', () => {
  let instituicaoId;

  it('cadastra instituição com UF em maiúsculas', async () => {
    const res = await req().post('/instituicoes', {
      nome: `Instituição Teste ${sufixo}`,
      sigla: 'IT',
      cidade: 'Joinville',
      estado: 'sc',
      site: 'https://example.com',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.estado).toBe('SC');
    instituicaoId = res.body.data.id;
  });

  it('valida UF e site', async () => {
    const res = await req().post('/instituicoes', { nome: 'Inválida', estado: 'SCX', site: 'nao-e-site' });
    expect(res.status).toBe(422);
    expect(res.body.errors.map((e) => e.field)).toEqual(expect.arrayContaining(['estado', 'site']));
  });

  it('cadastra curso vinculado e lista por instituição', async () => {
    const curso = await req().post('/cursos', { nome: `Curso Teste ${sufixo}`, instituicao_id: instituicaoId, nivel: 'tecnico' });
    expect(curso.status).toBe(201);
    expect(curso.body.data.instituicao.id).toBe(instituicaoId);
    const lista = await req().get(`/cursos?instituicao_id=${instituicaoId}`);
    expect(lista.body.data).toHaveLength(1);
  });

  it('não exclui instituição que possui cursos (409)', async () => {
    const res = await req().del(`/instituicoes/${instituicaoId}`);
    expect(res.status).toBe(409);
  });

  it('editor não pode cadastrar instituições (403)', async () => {
    const res = await req(editor).post('/instituicoes', { nome: 'Bloqueada' });
    expect(res.status).toBe(403);
  });
});

// Grupo de casos relacionados.
describe('Autores, orientadores e palavras-chave (RF38)', () => {
  it('editor cadastra e edita autor', async () => {
    const curso = await Curso.findOne();
    const criado = await req(editor).post('/autores', {
      nome: `Autor Teste ${sufixo}`,
      email: 'autor@example.com',
      curso_id: curso.id,
    });
    expect(criado.status).toBe(201);
    expect(criado.body.data.curso.id).toBe(curso.id);
    const editado = await req(editor).put(`/autores/${criado.body.data.id}`, { nome: `Autor Editado ${sufixo}` });
    expect(editado.body.data.nome).toBe(`Autor Editado ${sufixo}`);
  });

  it('valida e-mail do autor', async () => {
    const res = await req(editor).post('/autores', { nome: 'Autor', email: 'invalido' });
    expect(res.status).toBe(422);
  });

  it('pesquisa autores e mostra quantos trabalhos cada um possui', async () => {
    const res = await req(editor).get('/autores?q=Ana Clara');
    expect(res.body.data[0].nome).toBe('Ana Clara Martins');
    expect(Number(res.body.data[0].total_trabalhos)).toBeGreaterThan(0);
  });

  it('editor cadastra orientador com titulação', async () => {
    const res = await req(editor).post('/orientadores', { nome: `Prof. Teste ${sufixo}`, titulacao: 'doutor' });
    expect(res.status).toBe(201);
    expect(res.body.data.titulacao).toBe('doutor');
  });

  it('recusa titulação inválida', async () => {
    const res = await req(editor).post('/orientadores', { nome: 'Prof. X', titulacao: 'bacharel' });
    expect(res.status).toBe(422);
  });

  it('cadastra palavra-chave normalizada em minúsculas', async () => {
    const res = await req(editor).post('/palavras-chave', { termo: `  Termo ${sufixo.toUpperCase()} ` });
    expect(res.status).toBe(201);
    expect(res.body.data.termo).toBe(`termo ${sufixo}`);
  });
});
