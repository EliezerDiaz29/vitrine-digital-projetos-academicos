/** Testes da caixa de mensagens do painel. */
import { describe, it, expect, beforeAll } from 'vitest';
import { api, BASE, tokenDe, bearer } from '../helpers.js';
import { Contato } from '../../src/models/index.js';

let admin;

// Prepara os dados antes dos casos.
beforeAll(async () => {
  admin = await tokenDe('admin');
});

// Grupo de casos relacionados.
describe('Mensagens de contato (admin)', () => {
  it('lista mensagens com as não lidas primeiro e filtra por lida', async () => {
    const todas = await api().get(`${BASE}/admin/contatos`).set(bearer(admin));
    expect(todas.status).toBe(200);
    const lidas = todas.body.data.map((c) => c.lida);
    expect(lidas).toEqual([...lidas].sort((a, b) => Number(a) - Number(b)));

    const naoLidas = await api().get(`${BASE}/admin/contatos?lida=false`).set(bearer(admin));
    expect(naoLidas.body.data.length).toBeGreaterThan(0);
    naoLidas.body.data.forEach((c) => expect(c.lida).toBe(false));
  });

  it('marca como lida via PATCH e exclui', async () => {
    const contato = await Contato.create({
      nome: 'Teste',
      email: 'msg.teste@example.com',
      assunto: 'Assunto',
      mensagem: 'Mensagem de teste para o painel.',
      consentimento_lgpd: true,
    });
    const patch = await api().patch(`${BASE}/admin/contatos/${contato.id}`).set(bearer(admin)).send({ lida: true });
    expect(patch.status).toBe(200);
    expect(patch.body.data.lida).toBe(true);

    const invalido = await api().patch(`${BASE}/admin/contatos/${contato.id}`).set(bearer(admin)).send({ lida: 'talvez' });
    expect(invalido.status).toBe(422);

    expect((await api().delete(`${BASE}/admin/contatos/${contato.id}`).set(bearer(admin))).status).toBe(204);
    expect(await Contato.findByPk(contato.id)).toBeNull();
  });
});
