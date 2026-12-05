/** Testes unitários do tratador central de erros. */
import { describe, it, expect, vi } from 'vitest';
import multer from 'multer';
import errorHandler from '../../src/middlewares/errorHandler.js';
import AppError from '../../src/utils/AppError.js';

const executar = (erro) => {
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() };
  errorHandler(erro, {}, res, () => {});
  return { status: res.status.mock.calls[0][0], body: res.json.mock.calls[0][0] };
};

// Grupo de casos relacionados.
describe('errorHandler (RNF13)', () => {
  it('repassa status e mensagem de AppError', () => {
    const { status, body } = executar(AppError.unprocessable('Dados inválidos.', [{ field: 'x', message: 'y' }]));
    expect(status).toBe(422);
    expect(body).toEqual({ message: 'Dados inválidos.', errors: [{ field: 'x', message: 'y' }] });
  });

  it('não expõe detalhes técnicos de erros inesperados', () => {
    const { status, body } = executar(new Error('ER_ACCESS_DENIED: senha do banco xyz'));
    expect(status).toBe(500);
    expect(JSON.stringify(body)).not.toMatch(/ER_ACCESS|senha|stack/);
    expect(body.message).toMatch(/Erro interno/);
  });

  it('traduz erro de tamanho de arquivo do multer', () => {
    const { status, body } = executar(new multer.MulterError('LIMIT_FILE_SIZE'));
    expect(status).toBe(400);
    expect(body.message).toMatch(/tamanho máximo/);
  });
});
