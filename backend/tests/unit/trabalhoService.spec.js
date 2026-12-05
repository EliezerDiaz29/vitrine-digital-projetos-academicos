/** Testes unitários das regras de negócio dos trabalhos. */
import { describe, it, expect } from 'vitest';
import { validarRegrasDeNegocio, LIMITES } from '../../src/services/trabalhoService.js';

const responsavel = { id: 1, tipo: 'responsavel' };
const colab = (id) => ({ id, tipo: 'colaborador' });

const erros = (dados) => {
  try {
    validarRegrasDeNegocio(dados);
    return [];
  } catch (error) {
    expect(error.statusCode).toBe(422);
    return error.details.map((d) => d.message);
  }
};

// Grupo de casos relacionados.
describe('Regras de negócio do trabalho', () => {
  it('aceita 1 a 5 autores e 1 responsável com até 3 colaboradores', () => {
    expect(erros({ autores: [1], orientadores: [responsavel] })).toEqual([]);
    expect(erros({ autores: [1, 2, 3, 4, 5], orientadores: [responsavel, colab(2), colab(3), colab(4)] })).toEqual([]);
  });

  it('RN02: exige pelo menos um autor', () => {
    expect(erros({ autores: [], orientadores: [responsavel] })).toContain('O trabalho deve possuir pelo menos um autor.');
  });

  it(`RN04: no máximo ${LIMITES.MAX_AUTORES} autores`, () => {
    expect(erros({ autores: [1, 2, 3, 4, 5, 6], orientadores: [responsavel] })[0]).toMatch(/no máximo 5 autores/);
  });

  it('não permite autores repetidos', () => {
    expect(erros({ autores: [1, 1], orientadores: [responsavel] })).toContain('Há autores repetidos.');
  });

  it('RN14: exige exatamente um professor responsável', () => {
    expect(erros({ autores: [1], orientadores: [colab(2)] })[0]).toMatch(/exatamente um professor responsável/);
    expect(erros({ autores: [1], orientadores: [responsavel, { id: 2, tipo: 'responsavel' }] })[0]).toMatch(
      /exatamente um/,
    );
  });

  it(`RN14: no máximo ${LIMITES.MAX_COLABORADORES} colaboradores`, () => {
    const lista = [responsavel, colab(2), colab(3), colab(4), colab(5)];
    expect(erros({ autores: [1], orientadores: lista })[0]).toMatch(/No máximo 3 professores colaboradores/);
  });

  it('não permite o mesmo orientador duas vezes', () => {
    expect(erros({ autores: [1], orientadores: [responsavel, colab(1)] })).toContain('Há orientadores repetidos.');
  });

  it('acumula todas as violações em uma única resposta', () => {
    expect(erros({ autores: [], orientadores: [] })).toHaveLength(2);
  });
});
