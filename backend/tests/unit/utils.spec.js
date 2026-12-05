/** Testes unitários das funções utilitárias. */
import { describe, it, expect } from 'vitest';
import slugify from '../../src/utils/slugify.js';
import { parsePagination, paginationMeta } from '../../src/utils/pagination.js';
import AppError from '../../src/utils/AppError.js';

// Grupo de casos relacionados.
describe('slugify', () => {
  it('remove acentos, símbolos e espaços', () => {
    expect(slugify('Robótica & Inteligência Artificial!')).toBe('robotica-inteligencia-artificial');
  });

  it('remove hífens nas extremidades e trata valores vazios', () => {
    expect(slugify('  --Olá Mundo--  ')).toBe('ola-mundo');
    expect(slugify(null)).toBe('');
  });
});

// Grupo de casos relacionados.
describe('paginação', () => {
  it('usa valores padrão quando a query está vazia', () => {
    expect(parsePagination({})).toEqual({ page: 1, limit: 12, offset: 0 });
  });

  it('limita o tamanho da página e corrige valores inválidos', () => {
    expect(parsePagination({ page: '-3', limit: '9999' })).toEqual({ page: 1, limit: 48, offset: 0 });
    expect(parsePagination({ page: '3', limit: '10' })).toEqual({ page: 3, limit: 10, offset: 20 });
  });

  it('calcula o total de páginas', () => {
    expect(paginationMeta(25, { page: 1, limit: 10 })).toEqual({ total: 25, page: 1, limit: 10, totalPages: 3 });
    expect(paginationMeta(0, { page: 1, limit: 10 }).totalPages).toBe(1);
  });
});

// Grupo de casos relacionados.
describe('AppError', () => {
  it('cria erros com o status HTTP adequado', () => {
    expect(AppError.notFound().statusCode).toBe(404);
    expect(AppError.unauthorized().statusCode).toBe(401);
    expect(AppError.forbidden().statusCode).toBe(403);
    expect(AppError.conflict().statusCode).toBe(409);
    const erro = AppError.unprocessable('Inválido', [{ field: 'x', message: 'y' }]);
    expect(erro.statusCode).toBe(422);
    expect(erro.details).toHaveLength(1);
  });
});
