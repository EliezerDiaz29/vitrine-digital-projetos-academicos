/** Testes dos indicadores do painel. */
import { describe, it, expect } from 'vitest';
import { api, BASE, tokenDe, bearer } from '../helpers.js';
import { Trabalho, Contato } from '../../src/models/index.js';

// Grupo de casos relacionados.
describe('GET /admin/estatisticas (RF41)', () => {
  it('apresenta totais coerentes com o banco de dados', async () => {
    const res = await api().get(`${BASE}/admin/estatisticas`).set(bearer(await tokenDe('editor')));
    expect(res.status).toBe(200);
    const { totais, porArea, porEdicao, maisVistos, atualizadosRecentemente } = res.body.data;

    expect(totais.trabalhos).toBe(await Trabalho.count());
    expect(totais.publicados).toBe(await Trabalho.count({ where: { situacao: 'publicado' } }));
    expect(totais.rascunhos + totais.publicados + totais.arquivados).toBe(totais.trabalhos);
    expect(totais.mensagensNaoLidas).toBe(await Contato.count({ where: { lida: false } }));

    expect(porArea.reduce((s, a) => s + a.total, 0)).toBe(totais.publicados);
    expect(porEdicao.reduce((s, e) => s + e.total, 0)).toBe(totais.trabalhos);

    const views = maisVistos.map((t) => t.visualizacoes);
    expect(views).toEqual([...views].sort((a, b) => b - a));
    expect(atualizadosRecentemente.length).toBeGreaterThan(0);
  });
});
