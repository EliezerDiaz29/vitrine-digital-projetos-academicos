/** Testes do cadastro, edição, publicação e exclusão de trabalhos. */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { api, BASE, tokenDe, bearer, unico } from '../helpers.js';
import { Trabalho, Edicao, Area, Subarea, Curso, Autor, Orientador, Link, TrabalhoAutor } from '../../src/models/index.js';

let admin;
let editor;
let base;
const criados = [];

const vitrineContem = async (slug) => {
  const res = await api().get(`${BASE}/public/trabalhos/${slug}`);
  return res.status === 200;
};

// Prepara os dados antes dos casos.
beforeAll(async () => {
  admin = await tokenDe('admin');
  editor = await tokenDe('editor');
  const [edicao, area, curso, autores, orientadores] = await Promise.all([
    Edicao.findOne({ where: { ativa: true } }),
    Area.findOne({ where: { slug: 'tecnologia-da-informacao' } }),
    Curso.findOne({ where: { nome: 'Análise e Desenvolvimento de Sistemas' } }),
    Autor.findAll({ limit: 6, order: [['id', 'ASC']] }),
    Orientador.findAll({ limit: 5, order: [['id', 'ASC']] }),
  ]);
  const subarea = await Subarea.findOne({ where: { area_id: area.id } });
  base = { edicao, area, subarea, curso, autores, orientadores };
});

// Limpa o que os casos criaram.
afterAll(async () => {
  await Trabalho.destroy({ where: { id: criados } });
});

const payload = (extra = {}) => ({
  titulo: `Projeto de teste automatizado ${unico()}`,
  resumo: 'Resumo do projeto criado durante os testes automatizados da API.',
  unidade_curricular: 'Projeto Integrador',
  ano: 2026,
  edicao_id: base.edicao.id,
  area_id: base.area.id,
  subarea_id: base.subarea.id,
  curso_id: base.curso.id,
  autores: [base.autores[1].id, base.autores[0].id],
  orientadores: [
    { id: base.orientadores[0].id, tipo: 'responsavel' },
    { id: base.orientadores[1].id, tipo: 'colaborador' },
  ],
  palavras_chave: ['Testes', 'Automação'],
  links: [{ tipo: 'repositorio', titulo: 'Código-fonte', url: 'https://github.com/topics/testing' }],
  video_url: 'https://www.youtube.com/watch?v=aircAruvnKk',
  ...extra,
});

const criar = async (extra, token = admin) => {
  const res = await api().post(`${BASE}/admin/trabalhos`).set(bearer(token)).send(payload(extra));
  if (res.status === 201) criados.push(res.body.data.id);
  return res;
};

// Grupo de casos relacionados.
describe('Cadastro de trabalhos (RF32, CA08)', () => {
  it('cria o trabalho com todos os vínculos e responde 201 + Location', async () => {
    const res = await criar();
    expect(res.status).toBe(201);
    const t = res.body.data;
    expect(res.headers.location).toBe(`${BASE}/admin/trabalhos/${t.id}`);
    expect(t.slug).toMatch(/^projeto-de-teste-automatizado/);
    expect(t.situacao).toBe('rascunho');
    expect(t.instituicao_id).toBe(base.curso.instituicao_id); // derivada do curso (RN01)
    expect(t.autores.map((a) => a.id)).toEqual([base.autores[1].id, base.autores[0].id]); // ordem preservada
    expect(t.orientadores.map((o) => o.tipo)).toEqual(['responsavel', 'colaborador']);
    expect(t.palavrasChave.map((p) => p.termo).sort()).toEqual(['automação', 'testes']);
    expect(t.links).toHaveLength(1);
    expect(t.criador.nome).toBe('Administrador Senac');

    const doBanco = await Trabalho.findByPk(t.id);
    expect(doBanco.titulo).toBe(t.titulo);
  });

  it('editores também podem cadastrar trabalhos', async () => {
    const res = await criar({}, editor);
    expect(res.status).toBe(201);
    expect(res.body.data.criador.nome).toBe('Editora da Mostra');
  });

  it('gera slugs únicos para títulos repetidos (RN10)', async () => {
    const titulo = `Título duplicado ${unico()}`;
    const a = await criar({ titulo });
    const b = await criar({ titulo });
    expect(a.body.data.slug).not.toBe(b.body.data.slug);
    expect(b.body.data.slug).toMatch(/-2$/);
  });

  it('cria trabalho já publicado e registra a data de publicação', async () => {
    const res = await criar({ situacao: 'publicado' });
    expect(res.body.data.publicado_em).not.toBeNull();
    expect(await vitrineContem(res.body.data.slug)).toBe(true);
  });

  it('RN02: título, resumo e autores são obrigatórios (422)', async () => {
    const res = await api().post(`${BASE}/admin/trabalhos`).set(bearer(admin)).send({});
    expect(res.status).toBe(422);
    const campos = res.body.errors.map((e) => e.field);
    expect(campos).toEqual(expect.arrayContaining(['titulo', 'resumo', 'autores', 'area_id', 'curso_id', 'edicao_id']));
  });

  it('RN04: recusa mais de 5 autores', async () => {
    const res = await criar({ autores: base.autores.map((a) => a.id) });
    expect(res.status).toBe(422);
    expect(res.body.errors[0].message).toMatch(/no máximo 5 autores/);
  });

  it('RN14: recusa trabalho sem professor responsável', async () => {
    const res = await criar({ orientadores: [{ id: base.orientadores[0].id, tipo: 'colaborador' }] });
    expect(res.status).toBe(422);
  });

  it('RN14: recusa mais de 3 colaboradores', async () => {
    const [r, ...outros] = base.orientadores;
    const res = await criar({
      orientadores: [{ id: r.id, tipo: 'responsavel' }, ...outros.map((o) => ({ id: o.id, tipo: 'colaborador' }))],
    });
    expect(res.status).toBe(422);
    expect(res.body.errors[0].message).toMatch(/No máximo 3/);
  });

  it('RN03 / RN01: recusa área ou curso inexistentes', async () => {
    const res = await criar({ area_id: 99999, curso_id: 99999, subarea_id: null });
    expect(res.status).toBe(422);
    expect(res.body.errors.map((e) => e.field)).toEqual(expect.arrayContaining(['area_id', 'curso_id']));
  });

  it('recusa subárea que não pertence à área selecionada', async () => {
    const gestao = await Area.findOne({ where: { slug: 'gestao-e-negocios' } });
    const outra = await Subarea.findOne({ where: { area_id: gestao.id } });
    const res = await criar({ subarea_id: outra.id });
    expect(res.status).toBe(422);
    expect(res.body.errors[0].field).toBe('subarea_id');
  });

  it('recusa autor inexistente', async () => {
    const res = await criar({ autores: [99999] });
    expect(res.status).toBe(422);
    expect(res.body.errors[0].field).toBe('autores');
  });

  it('valida URLs de vídeo e links', async () => {
    const res = await criar({ video_url: 'nao-e-url', links: [{ titulo: 'X1', url: 'invalida' }] });
    expect(res.status).toBe(422);
    expect(res.body.errors.map((e) => e.field)).toEqual(expect.arrayContaining(['video_url', 'links[0].url']));
  });
});

// Grupo de casos relacionados.
describe('Edição de trabalhos (RF33, CA09)', () => {
  it('atualiza dados e substitui autores, orientadores, palavras e links', async () => {
    const { body } = await criar();
    const { id } = body.data;
    const novoTitulo = `Título atualizado ${unico()}`;

    const res = await api()
      .put(`${BASE}/admin/trabalhos/${id}`)
      .set(bearer(editor))
      .send(
        payload({
          titulo: novoTitulo,
          autores: [base.autores[3].id],
          orientadores: [{ id: base.orientadores[2].id, tipo: 'responsavel' }],
          palavras_chave: ['nova palavra'],
          links: [],
        }),
      );

    expect(res.status).toBe(200);
    expect(res.body.data.titulo).toBe(novoTitulo);
    expect(res.body.data.slug).toMatch(/^titulo-atualizado/);
    expect(res.body.data.autores.map((a) => a.id)).toEqual([base.autores[3].id]);
    expect(res.body.data.orientadores).toHaveLength(1);
    expect(res.body.data.palavrasChave.map((p) => p.termo)).toEqual(['nova palavra']);
    expect(res.body.data.editor.nome).toBe('Editora da Mostra');
    expect(await Link.count({ where: { trabalho_id: id } })).toBe(0);
    expect(await TrabalhoAutor.count({ where: { trabalho_id: id } })).toBe(1);
  });

  it('retorna 404 ao editar trabalho inexistente', async () => {
    const res = await api().put(`${BASE}/admin/trabalhos/99999`).set(bearer(admin)).send(payload());
    expect(res.status).toBe(404);
  });

  it('retorna 422 para id inválido', async () => {
    const res = await api().get(`${BASE}/admin/trabalhos/abc`).set(bearer(admin));
    expect(res.status).toBe(422);
  });
});

// Grupo de casos relacionados.
describe('Situação e destaque via PATCH (RF35, CA10)', () => {
  it('publicado aparece na vitrine; rascunho e arquivado somem (RN07, RN08)', async () => {
    const { body } = await criar();
    const { id, slug } = body.data;
    const patch = (dados) => api().patch(`${BASE}/admin/trabalhos/${id}`).set(bearer(editor)).send(dados);

    expect(await vitrineContem(slug)).toBe(false);

    let res = await patch({ situacao: 'publicado' });
    expect(res.status).toBe(200);
    expect(res.body.data.publicado_em).not.toBeNull();
    expect(await vitrineContem(slug)).toBe(true);

    res = await patch({ situacao: 'rascunho' });
    expect(res.body.data.situacao).toBe('rascunho');
    expect(await vitrineContem(slug)).toBe(false);

    await patch({ situacao: 'arquivado' });
    expect(await vitrineContem(slug)).toBe(false);
  });

  it('marca e desmarca destaque', async () => {
    const { body } = await criar({ situacao: 'publicado' });
    const patch = (dados) => api().patch(`${BASE}/admin/trabalhos/${body.data.id}`).set(bearer(admin)).send(dados);
    expect((await patch({ destaque: true })).body.data.destaque).toBe(true);
    expect((await patch({ destaque: false })).body.data.destaque).toBe(false);
  });

  it('recusa situação inválida ou corpo vazio', async () => {
    const id = criados[0];
    const invalida = await api().patch(`${BASE}/admin/trabalhos/${id}`).set(bearer(admin)).send({ situacao: 'excluido' });
    const vazio = await api().patch(`${BASE}/admin/trabalhos/${id}`).set(bearer(admin)).send({});
    expect(invalida.status).toBe(422);
    expect(vazio.status).toBe(422);
  });
});

// Grupo de casos relacionados.
describe('Listagem administrativa', () => {
  it('lista todas as situações e filtra por situação e busca', async () => {
    const todos = await api().get(`${BASE}/admin/trabalhos?limit=100`).set(bearer(editor));
    expect(todos.body.meta.total).toBe(await Trabalho.count());

    const rascunhos = await api().get(`${BASE}/admin/trabalhos?situacao=rascunho&limit=100`).set(bearer(editor));
    rascunhos.body.data.forEach((t) => expect(t.situacao).toBe('rascunho'));
    expect(rascunhos.body.meta.total).toBe(await Trabalho.count({ where: { situacao: 'rascunho' } }));

    const busca = await api().get(`${BASE}/admin/trabalhos?q=compostagem`).set(bearer(editor));
    expect(busca.body.data[0].titulo).toMatch(/Compostagem/);
  });

  it('exibe o detalhe administrativo de um rascunho (oculto na vitrine)', async () => {
    const rascunho = await Trabalho.findOne({ where: { situacao: 'rascunho' } });
    const res = await api().get(`${BASE}/admin/trabalhos/${rascunho.id}`).set(bearer(editor));
    expect(res.status).toBe(200);
    expect(res.body.data.situacao).toBe('rascunho');
  });
});

// Grupo de casos relacionados.
describe('Exclusão de trabalhos (RF34, RN09)', () => {
  it('editor não pode excluir (403)', async () => {
    const { body } = await criar();
    const res = await api().delete(`${BASE}/admin/trabalhos/${body.data.id}`).set(bearer(editor));
    expect(res.status).toBe(403);
  });

  it('administrador exclui (204) e os vínculos são removidos em cascata', async () => {
    const { body } = await criar();
    const { id } = body.data;
    const res = await api().delete(`${BASE}/admin/trabalhos/${id}`).set(bearer(admin));
    expect(res.status).toBe(204);
    expect(await Trabalho.findByPk(id)).toBeNull();
    expect(await TrabalhoAutor.count({ where: { trabalho_id: id } })).toBe(0);
    expect(await Link.count({ where: { trabalho_id: id } })).toBe(0);
  });

  it('retorna 404 ao excluir trabalho inexistente', async () => {
    const res = await api().delete(`${BASE}/admin/trabalhos/99999`).set(bearer(admin));
    expect(res.status).toBe(404);
  });
});
