/** Testes da verificação de disponibilidade e do tratamento de rotas inexistentes. */
import { describe, it, expect } from 'vitest';
import { api, BASE } from '../helpers.js';

// Grupo de casos relacionados.
describe('Infraestrutura da API', () => {
  it('GET /health responde 200 com status ok', async () => {
    const res = await api().get(`${BASE}/health`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('retorna 404 em JSON para rotas inexistentes', async () => {
    const res = await api().get(`${BASE}/rota-que-nao-existe`);
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/não encontrada/);
  });

  it('aplica cabeçalhos de segurança do helmet e oculta o x-powered-by', async () => {
    const res = await api().get(`${BASE}/health`);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('responde 400 quando o corpo JSON é inválido', async () => {
    const res = await api()
      .post(`${BASE}/sessoes`)
      .set('Content-Type', 'application/json')
      .send('{"email": ');
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/JSON inválido/);
  });

  it('permite CORS para a origem configurada do frontend', async () => {
    const res = await api().get(`${BASE}/health`).set('Origin', 'http://localhost:5173');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  it('não libera CORS para origens desconhecidas', async () => {
    const res = await api().get(`${BASE}/health`).set('Origin', 'http://site-malicioso.com');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
