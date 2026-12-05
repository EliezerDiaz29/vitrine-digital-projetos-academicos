/** Testes de listagem, filtros e pesquisa de trabalhos. */
import { describe, it, expect } from 'vitest';
import { Op } from 'sequelize';
import { api, BASE } from '../helpers.js';
import { Trabalho, Area, Edicao, Autor, Instituicao } from '../../src/models/index.js';

const listar = (query = '') => api().get(`${BASE}/public/trabalhos${query}`);
const PUBLICADO = { situacao: 'publicado' };

// Grupo de casos relacionados.
describe('GET /public/trabalhos - listagem (RF08, CA02)', () => {
  it('lista apenas trabalhos publicados, paginados (RN07, RN08)', async () => {
    const res = await listar('?limit=48');
    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBe(await Trabalho.count({ where: PUBLICADO }));
    res.body.data.forEach((t) => expect(t.situacao).toBe('publicado'));
  });

  it('não exibe rascunhos nem arquivados', async () => {
    const ocultos = await Trabalho.findAll({ where: { situacao: { [Op.ne]: 'publicado' } } });
    expect(ocultos.length).toBeGreaterThan(0);
    const res = await listar('?limit=48');
    const ids = res.body.data.map((t) => t.id);
    ocultos.forEach((t) => expect(ids).not.toContain(t.id));
  });

  it('respeita page e limit', async () => {
    const pagina1 = await listar('?limit=5&page=1&ordenar=titulo');
    const pagina2 = await listar('?limit=5&page=2&ordenar=titulo');
    expect(pagina1.body.data).toHaveLength(5);
    expect(pagina1.body.meta).toMatchObject({ page: 1, limit: 5 });
    expect(pagina1.body.meta.totalPages).toBe(Math.ceil(pagina1.body.meta.total / 5));
    expect(pagina2.body.data[0].id).not.toBe(pagina1.body.data[0].id);
  });

  it('ordena por título', async () => {
    const res = await listar('?ordenar=titulo&limit=48');
    const titulos = res.body.data.map((t) => t.titulo);
    expect(titulos).toEqual([...titulos].sort((a, b) => a.localeCompare(b, 'pt-BR')));
  });

  it('cada card traz área, edição, instituição, autores e capa', async () => {
    const res = await listar('?limit=1');
    const [card] = res.body.data;
    expect(card.area).toMatchObject({ nome: expect.any(String), cor: expect.any(String) });
    expect(card.edicao).toMatchObject({ ano: expect.any(Number) });
    expect(card.instituicao).toMatchObject({ nome: expect.any(String) });
    expect(card.autores.length).toBeGreaterThan(0);
    expect(card.capa).toHaveProperty('miniatura_url');
  });
});

// Grupo de casos relacionados.
describe('Filtros e pesquisa (RF11 a RF18)', () => {
  it('filtra por área via slug - somente trabalhos daquela área (CA03)', async () => {
    const area = await Area.findOne({ where: { slug: 'tecnologia-da-informacao' } });
    const res = await listar(`?area=${area.slug}&limit=48`);
    expect(res.body.meta.total).toBe(await Trabalho.count({ where: { ...PUBLICADO, area_id: area.id } }));
    res.body.data.forEach((t) => expect(t.area.id).toBe(area.id));
  });

  it('filtra por área via id', async () => {
    const area = await Area.findOne({ where: { slug: 'gestao-e-negocios' } });
    const res = await listar(`?area=${area.id}`);
    res.body.data.forEach((t) => expect(t.area.id).toBe(area.id));
  });

  it('informa a quantidade por área considerando os demais filtros (RF10)', async () => {
    const edicao = await Edicao.findOne({ where: { slug: 'mostra-2026' } });
    const area = await Area.findOne({ where: { slug: 'tecnologia-da-informacao' } });
    const res = await listar(`?edicao=${edicao.slug}&area=${area.slug}`);
    const contagem = res.body.meta.contagemPorArea;
    const totalEdicao = Object.values(contagem).reduce((a, b) => a + b, 0);
    expect(totalEdicao).toBe(await Trabalho.count({ where: { ...PUBLICADO, edicao_id: edicao.id } }));
    expect(contagem[area.id]).toBe(res.body.meta.total);
  });

  it('filtra por edição (RF45)', async () => {
    const edicao = await Edicao.findOne({ where: { slug: 'mostra-2025' } });
    const res = await listar(`?edicao=${edicao.slug}&limit=48`);
    expect(res.body.meta.total).toBe(await Trabalho.count({ where: { ...PUBLICADO, edicao_id: edicao.id } }));
    res.body.data.forEach((t) => expect(t.edicao.id).toBe(edicao.id));
  });

  it('pesquisa por título (RF12, CA04)', async () => {
    const res = await listar('?titulo=qualidade do ar');
    expect(res.body.data.map((t) => t.titulo)).toEqual(['Monitoramento de qualidade do ar com IoT']);
  });

  it('pesquisa pelo nome de um autor (RF13, CA05)', async () => {
    const autor = await Autor.findOne({ where: { nome: 'Ana Clara Martins' } });
    const esperados = await Trabalho.count({
      where: PUBLICADO,
      include: [{ model: Autor, as: 'autores', where: { id: autor.id } }],
    });
    const res = await listar('?autor=ana clara&limit=48');
    expect(res.body.meta.total).toBe(esperados);
    res.body.data.forEach((t) => expect(t.autores.map((a) => a.nome)).toContain('Ana Clara Martins'));
  });

  it('pesquisa pela instituição - nome ou id (RF14)', async () => {
    const inst = await Instituicao.findOne({ where: { nome: 'Faculdade Senac Florianópolis' } });
    const porNome = await listar('?instituicao=Florianópolis&limit=48');
    const porId = await listar(`?instituicao=${inst.id}&limit=48`);
    expect(porNome.body.meta.total).toBe(await Trabalho.count({ where: { ...PUBLICADO, instituicao_id: inst.id } }));
    expect(porId.body.meta.total).toBe(porNome.body.meta.total);
  });

  it('pesquisa por palavra-chave (RF15)', async () => {
    const res = await listar('?palavra=iot');
    expect(res.body.data.map((t) => t.titulo)).toContain('Monitoramento de qualidade do ar com IoT');
  });

  it('pesquisa por curso e ano', async () => {
    const res = await listar('?curso=Gastronomia&ano=2025');
    expect(res.body.data.length).toBeGreaterThan(0);
    res.body.data.forEach((t) => {
      expect(t.curso.nome).toBe('Gastronomia');
      expect(t.ano).toBe(2025);
    });
  });

  it('busca geral (q) encontra por título, autor, palavra-chave ou instituição', async () => {
    const [porTitulo, porAutor, porPalavra, porInstituicao] = await Promise.all([
      listar('?q=phishing'),
      listar('?q=Ana Clara Martins'),
      listar('?q=compostagem'),
      listar('?q=Blumenau&limit=48'),
    ]);
    expect(porTitulo.body.data[0].titulo).toMatch(/phishing/i);
    expect(porAutor.body.meta.total).toBeGreaterThan(0);
    porAutor.body.data.forEach((t) => expect(t.autores.map((a) => a.nome)).toContain('Ana Clara Martins'));
    // "compostagem" pertence apenas a um rascunho: não pode aparecer (RN12).
    expect(porPalavra.body.meta.total).toBe(0);
    porInstituicao.body.data.forEach((t) => expect(t.instituicao.nome).toMatch(/Blumenau/));
  });

  it('combina filtros (área + edição + busca) - RF16', async () => {
    const res = await listar('?area=tecnologia-da-informacao&edicao=mostra-2026&q=inteligência');
    res.body.data.forEach((t) => {
      expect(t.area.slug).toBe('tecnologia-da-informacao');
      expect(t.edicao.ano).toBe(2026);
    });
  });

  it('retorna lista vazia quando nada é encontrado (RF17)', async () => {
    const res = await listar('?q=termo-que-nao-existe-xyz');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.meta.total).toBe(0);
  });

  it('slug de área inexistente não retorna trabalhos', async () => {
    const res = await listar('?area=area-inexistente');
    expect(res.body.meta.total).toBe(0);
  });

  it('sem filtros volta à listagem completa (RF18)', async () => {
    const res = await listar();
    expect(res.body.meta.total).toBe(await Trabalho.count({ where: PUBLICADO }));
  });

  it('não é vulnerável a injeção de SQL nos filtros', async () => {
    const res = await listar(`?autor=${encodeURIComponent("' OR 1=1 --")}`);
    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBe(0);
  });
});

// Grupo de casos relacionados.
describe('Pesquisa por um ou mais autores', () => {
  it('lista somente autores com trabalhos publicados, com a quantidade', async () => {
    const res = await api().get(`${BASE}/public/autores`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(1);
    res.body.data.forEach((a) => expect(a.total).toBeGreaterThan(0));
  });

  it('retorna os trabalhos de qualquer um dos autores escolhidos', async () => {
    const { body } = await api().get(`${BASE}/public/autores`);
    const [a, b] = body.data;
    const res = await listar(`?autores=${a.id},${b.id}&limit=48`);
    expect(res.body.meta.total).toBeGreaterThanOrEqual(Math.max(a.total, b.total));
    res.body.data.forEach((t) => expect(t.autores.some((x) => [a.id, b.id].includes(x.id))).toBe(true));
  });

  it('ignora valores que não são ids (sem injeção de SQL)', async () => {
    const todos = await listar('?limit=48');
    const res = await listar(`?autores=${encodeURIComponent('1); DROP TABLE autores;--')}&limit=48`);
    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBe(todos.body.meta.total);
  });

  it('lista instituições com a quantidade de trabalhos publicados', async () => {
    const res = await api().get(`${BASE}/public/instituicoes`);
    expect(res.status).toBe(200);
    const soma = res.body.data.reduce((s, i) => s + i.total, 0);
    expect(soma).toBe(await Trabalho.count({ where: PUBLICADO }));
  });
});
