/** Testes dos dados da página inicial e das listas públicas. */
import { describe, it, expect } from 'vitest';
import { api, BASE } from '../helpers.js';
import { Trabalho, Edicao, Area } from '../../src/models/index.js';

// Grupo de casos relacionados.
describe('GET /public/resumo (página inicial - RF01 a RF06, CA01)', () => {
  it('apresenta a edição ativa e as estatísticas gerais', async () => {
    const res = await api().get(`${BASE}/public/resumo`);
    expect(res.status).toBe(200);

    const { edicao, estatisticas } = res.body.data;
    const ativa = await Edicao.findOne({ where: { ativa: true } });
    expect(edicao.id).toBe(ativa.id);

    const publicados = await Trabalho.count({ where: { situacao: 'publicado' } });
    const daEdicao = await Trabalho.count({ where: { situacao: 'publicado', edicao_id: ativa.id } });
    expect(estatisticas.totalPublicados).toBe(publicados); // RF03
    expect(estatisticas.totalEdicao).toBe(daEdicao);
    expect(estatisticas.totalAreas).toBe(await Area.count());
    expect(estatisticas.totalEdicoes).toBe(await Edicao.count());
  });

  it('lista as áreas com a quantidade de publicados da edição ativa (RF04, RN13)', async () => {
    const res = await api().get(`${BASE}/public/resumo`);
    const { areas, edicao } = res.body.data;
    expect(areas.length).toBe(await Area.count());
    for (const area of areas) {
      // eslint-disable-next-line no-await-in-loop
      const esperado = await Trabalho.count({ where: { situacao: 'publicado', edicao_id: edicao.id, area_id: area.id } });
      expect(area.total, area.nome).toBe(esperado);
    }
  });

  it('apresenta somente destaques publicados, com capa e autores (RF06)', async () => {
    const res = await api().get(`${BASE}/public/resumo`);
    const { destaques } = res.body.data;
    expect(destaques.length).toBeGreaterThan(0);
    destaques.forEach((t) => {
      expect(t.situacao).toBe('publicado');
      expect(t.destaque).toBe(true);
      expect(t.capa?.url).toMatch(/\/uploads\/trabalhos\/\d+\/.+\.webp$/);
      expect(t.autores.length).toBeGreaterThan(0);
      expect(t).not.toHaveProperty('criado_por');
    });
  });
});

// Grupo de casos relacionados.
describe('GET /public/areas e /public/edicoes', () => {
  it('lista áreas com subáreas e total de publicados', async () => {
    const res = await api().get(`${BASE}/public/areas`);
    expect(res.status).toBe(200);
    const total = res.body.data.reduce((soma, a) => soma + a.total, 0);
    expect(total).toBe(await Trabalho.count({ where: { situacao: 'publicado' } }));
    expect(res.body.data[0].subareas.length).toBeGreaterThan(0);
  });

  it('filtra a contagem das áreas por edição', async () => {
    const edicao = await Edicao.findOne({ where: { slug: 'mostra-2024' } });
    const res = await api().get(`${BASE}/public/areas?edicao=${edicao.id}`);
    const total = res.body.data.reduce((soma, a) => soma + a.total, 0);
    expect(total).toBe(await Trabalho.count({ where: { situacao: 'publicado', edicao_id: edicao.id } }));
  });

  it('mantém as edições anteriores disponíveis e informa a atual (RF45 a RF47)', async () => {
    const res = await api().get(`${BASE}/public/edicoes`);
    expect(res.status).toBe(200);
    expect(res.body.data.map((e) => e.ano)).toEqual([2026, 2025, 2024]);
    const ativa = await Edicao.findOne({ where: { ativa: true } });
    expect(res.body.meta.atualId).toBe(ativa.id);
    res.body.data.forEach((e) => expect(e.total).toEqual(expect.any(Number)));
  });

  it('devolve as opções de filtro apenas com valores de trabalhos publicados', async () => {
    const res = await api().get(`${BASE}/public/filtros`);
    expect(res.status).toBe(200);
    expect(res.body.data.anos).toEqual(expect.arrayContaining([2024, 2025, 2026]));
    expect(res.body.data.instituicoes.length).toBeGreaterThan(0);
    expect(res.body.data.cursos.length).toBeGreaterThan(0);
  });
});
