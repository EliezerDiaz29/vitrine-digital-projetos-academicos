/** Testes da página de detalhes de um trabalho. */
import { describe, it, expect } from 'vitest';
import { api, BASE } from '../helpers.js';
import { Trabalho } from '../../src/models/index.js';

const SLUG = 'assistente-virtual-para-atendimento-academico-com-ia';

// Grupo de casos relacionados.
describe('GET /public/trabalhos/:slug - detalhes (RF19 a RF30, CA06)', () => {
  it('apresenta todas as informações cadastradas do trabalho', async () => {
    const res = await api().get(`${BASE}/public/trabalhos/${SLUG}`);
    expect(res.status).toBe(200);
    const t = res.body.data;

    expect(t.titulo).toBe('Assistente virtual para atendimento acadêmico com IA'); // RF20
    expect(t.autores.length).toBeGreaterThan(0); // RF21
    expect(t.autores.map((a) => a.ordem)).toEqual([...t.autores.map((a) => a.ordem)].sort());
    expect(t.orientadores[0].tipo).toBe('responsavel'); // RF22 (responsável primeiro)
    expect(t.instituicao).toMatchObject({ nome: expect.any(String), cidade: expect.any(String), estado: 'SC' }); // RF23
    expect(t.area.nome).toBe('Tecnologia da Informação'); // RF24
    expect(t.subarea.nome).toBe('Inteligência Artificial');
    expect(t.resumo.length).toBeGreaterThan(20); // RF25
    expect(t.palavrasChave.map((p) => p.termo)).toContain('inteligência artificial'); // RF26
    expect(t.imagens.length).toBeGreaterThan(0); // RF27
    expect(t.imagens[0]).toMatchObject({ url: expect.any(String), texto_alternativo: expect.any(String) });
    expect(t.video_url).toMatch(/youtube\.com/); // RF28
    expect(t.documentos[0]).toMatchObject({ mime_type: 'application/pdf' }); // RF29
    expect(t.links.length).toBeGreaterThan(0); // RF30
    expect(t).not.toHaveProperty('criado_por');
  });

  it('também encontra o trabalho pelo id', async () => {
    const trabalho = await Trabalho.findOne({ where: { slug: SLUG } });
    const res = await api().get(`${BASE}/public/trabalhos/${trabalho.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.slug).toBe(SLUG);
  });

  it('incrementa o contador de visualizações', async () => {
    const antes = (await Trabalho.findOne({ where: { slug: SLUG } })).visualizacoes;
    const res = await api().get(`${BASE}/public/trabalhos/${SLUG}`);
    const depois = (await Trabalho.findOne({ where: { slug: SLUG } })).visualizacoes;
    expect(depois).toBe(antes + 1);
    expect(res.body.data.visualizacoes).toBe(depois);
  });

  it('sugere trabalhos relacionados da mesma área, sem repetir o atual', async () => {
    const res = await api().get(`${BASE}/public/trabalhos/${SLUG}`);
    const { relacionados, id, area } = res.body.data;
    expect(relacionados.length).toBeGreaterThan(0);
    relacionados.forEach((r) => {
      expect(r.id).not.toBe(id);
      expect(r.area.id).toBe(area.id);
      expect(r.situacao).toBe('publicado');
    });
  });

  it.each([
    ['rascunho', 'painel-de-indicadores-financeiros-para-meis'],
    ['arquivado', 'sistema-legado-de-chamados-versao-descontinuada'],
  ])('retorna 404 para trabalho %s', async (situacao, slug) => {
    const trabalho = await Trabalho.findOne({ where: { slug } });
    expect(trabalho.situacao).toBe(situacao);
    const res = await api().get(`${BASE}/public/trabalhos/${slug}`);
    expect(res.status).toBe(404);
  });

  it('retorna 404 para slug inexistente', async () => {
    const res = await api().get(`${BASE}/public/trabalhos/nao-existe`);
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/não encontrado/);
  });
});
