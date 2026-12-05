/** Testes do formulário público de contato. */
import { describe, it, expect, afterAll } from 'vitest';
import { api, BASE } from '../helpers.js';
import { Contato } from '../../src/models/index.js';

const valido = {
  nome: 'Visitante de Teste',
  email: 'visitante.teste@example.com',
  assunto: 'Dúvida sobre a mostra',
  mensagem: 'Gostaria de saber quando ocorre a próxima edição.',
  consentimento_lgpd: true,
};

// Grupo de casos relacionados.
describe('POST /public/contatos', () => {
  // Limpa o que os casos criaram.
  afterAll(async () => {
    await Contato.destroy({ where: { email: valido.email } });
  });

  it('registra a mensagem com consentimento LGPD (201)', async () => {
    const res = await api().post(`${BASE}/public/contatos`).send(valido);
    expect(res.status).toBe(201);
    expect(res.body.data.id).toEqual(expect.any(Number));
    const salvo = await Contato.findByPk(res.body.data.id);
    expect(salvo).toMatchObject({ nome: valido.nome, consentimento_lgpd: true, lida: false });
  });

  it('exige o consentimento LGPD (RNF16)', async () => {
    const res = await api().post(`${BASE}/public/contatos`).send({ ...valido, consentimento_lgpd: false });
    expect(res.status).toBe(422);
    expect(res.body.errors.map((e) => e.field)).toContain('consentimento_lgpd');
  });

  it('valida todos os campos do formulário (RNF07)', async () => {
    const res = await api().post(`${BASE}/public/contatos`).send({ nome: 'A', email: 'x', assunto: '', mensagem: 'curta' });
    expect(res.status).toBe(422);
    expect(res.body.errors.map((e) => e.field)).toEqual(
      expect.arrayContaining(['nome', 'email', 'assunto', 'mensagem', 'consentimento_lgpd']),
    );
  });

  it('a listagem de mensagens não é pública', async () => {
    const res = await api().get(`${BASE}/public/contatos`);
    expect(res.status).toBe(404);
  });
});
