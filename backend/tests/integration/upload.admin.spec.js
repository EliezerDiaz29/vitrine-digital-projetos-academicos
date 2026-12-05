/** Testes do envio e da remoção de imagens e documentos. */
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import sharp from 'sharp';
import { api, BASE, tokenDe, bearer } from '../helpers.js';
import { Trabalho, Arquivo, Edicao, Area, Curso } from '../../src/models/index.js';
import env from '../../src/config/env.js';

sharp.cache(false);

let admin;
let editor;
let trabalho;
let png;
const pdf = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF');

const caminhoAbsoluto = (relativo) => path.join(env.upload.dir, relativo);
const urlArquivos = () => `${BASE}/admin/trabalhos/${trabalho.id}/arquivos`;

// Prepara os dados antes dos casos.
beforeAll(async () => {
  admin = await tokenDe('admin');
  editor = await tokenDe('editor');
  const [edicao, area, curso] = await Promise.all([Edicao.findOne(), Area.findOne(), Curso.findOne()]);
  trabalho = await Trabalho.create({
    titulo: 'Trabalho para teste de upload',
    slug: `upload-teste-${Date.now()}`,
    resumo: 'Trabalho criado para validar o envio de arquivos.',
    ano: 2026,
    edicao_id: edicao.id,
    area_id: area.id,
    curso_id: curso.id,
    instituicao_id: curso.instituicao_id,
  });
  png = await sharp({ create: { width: 2400, height: 1600, channels: 3, background: '#004A8D' } }).png().toBuffer();
});

// Limpa o que os casos criaram.
afterAll(async () => {
  if (trabalho) {
    await api().delete(`${BASE}/admin/trabalhos/${trabalho.id}`).set(bearer(admin));
  }
});

// Grupo de casos relacionados.
describe('Upload de arquivos - /admin/trabalhos/:id/arquivos (RF39)', () => {
  let imagem;
  let documento;

  it('envia imagem e PDF juntos (201)', async () => {
    const res = await api()
      .post(urlArquivos())
      .set(bearer(editor))
      .field('legenda', 'Protótipo')
      .attach('arquivos', png, { filename: 'foto.png', contentType: 'image/png' })
      .attach('arquivos', pdf, { filename: 'poster.pdf', contentType: 'application/pdf' });

    expect(res.status).toBe(201);
    expect(res.body.data).toHaveLength(2);
    [imagem, documento] = res.body.data;
    expect(imagem).toMatchObject({ tipo: 'imagem', mime_type: 'image/webp', legenda: 'Protótipo', nome_original: 'foto.png' });
    expect(documento).toMatchObject({ tipo: 'documento', mime_type: 'application/pdf' });
  });

  it('converte a imagem para WebP, limita a largura e gera miniatura (RNF10)', async () => {
    const meta = await sharp(caminhoAbsoluto(imagem.caminho)).metadata();
    const thumb = await sharp(caminhoAbsoluto(imagem.miniatura)).metadata();
    expect(meta.format).toBe('webp');
    expect(meta.width).toBe(1600);
    expect(thumb.width).toBe(480);
    expect(imagem.tamanho).toBeLessThan(png.length);
  });

  it('define texto alternativo padrão para acessibilidade (RNF11)', () => {
    expect(imagem.texto_alternativo).toContain('Trabalho para teste de upload');
  });

  it('serve os arquivos publicamente em /uploads', async () => {
    const caminhoUrl = new URL(imagem.url).pathname;
    const res = await api().get(caminhoUrl);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('image/webp');
  });

  it('lista os arquivos do trabalho', async () => {
    const res = await api().get(urlArquivos()).set(bearer(editor));
    expect(res.status).toBe(200);
    expect(res.body.data.map((a) => a.id)).toEqual(expect.arrayContaining([imagem.id, documento.id]));
  });

  it('atualiza legenda, texto alternativo e ordem via PATCH', async () => {
    const res = await api()
      .patch(`${urlArquivos()}/${imagem.id}`)
      .set(bearer(editor))
      .send({ legenda: 'Nova legenda', texto_alternativo: 'Robô azul sobre a mesa', ordem: 9 });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ legenda: 'Nova legenda', texto_alternativo: 'Robô azul sobre a mesa', ordem: 9 });
  });

  it('recusa tipos de arquivo não permitidos', async () => {
    const res = await api()
      .post(urlArquivos())
      .set(bearer(editor))
      .attach('arquivos', Buffer.from('texto'), { filename: 'nota.txt', contentType: 'text/plain' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/não permitido/);
  });

  it('recusa PDF falso (assinatura inválida)', async () => {
    const res = await api()
      .post(urlArquivos())
      .set(bearer(editor))
      .attach('arquivos', Buffer.from('nao sou pdf'), { filename: 'falso.pdf', contentType: 'application/pdf' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/não é um PDF válido/);
  });

  it('recusa imagem corrompida', async () => {
    const res = await api()
      .post(urlArquivos())
      .set(bearer(editor))
      .attach('arquivos', Buffer.from('nao sou imagem'), { filename: 'falsa.png', contentType: 'image/png' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Imagem inválida/);
  });

  it('recusa arquivo acima do tamanho máximo', async () => {
    const grande = Buffer.alloc(env.upload.maxSizeMb * 1024 * 1024 + 10, 0);
    grande.write('%PDF-');
    const res = await api()
      .post(urlArquivos())
      .set(bearer(editor))
      .attach('arquivos', grande, { filename: 'grande.pdf', contentType: 'application/pdf' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/tamanho máximo/);
  });

  it('retorna 400 quando nenhum arquivo é enviado', async () => {
    const res = await api().post(urlArquivos()).set(bearer(editor)).field('legenda', 'sem arquivo');
    expect(res.status).toBe(400);
  });

  it('retorna 404 para trabalho inexistente', async () => {
    const res = await api()
      .post(`${BASE}/admin/trabalhos/99999/arquivos`)
      .set(bearer(editor))
      .attach('arquivos', pdf, { filename: 'poster.pdf', contentType: 'application/pdf' });
    expect(res.status).toBe(404);
  });

  it('exige autenticação', async () => {
    const res = await api().get(urlArquivos());
    expect(res.status).toBe(401);
  });

  it('exclui o arquivo do banco e do disco (204)', async () => {
    const res = await api().delete(`${urlArquivos()}/${imagem.id}`).set(bearer(editor));
    expect(res.status).toBe(204);
    expect(await Arquivo.findByPk(imagem.id)).toBeNull();
    expect(fs.existsSync(caminhoAbsoluto(imagem.caminho))).toBe(false);
    expect(fs.existsSync(caminhoAbsoluto(imagem.miniatura))).toBe(false);
  });

  it('não encontra arquivo de outro trabalho (404)', async () => {
    const res = await api().delete(`${BASE}/admin/trabalhos/${trabalho.id}/arquivos/${documento.id + 99999}`).set(bearer(editor));
    expect(res.status).toBe(404);
  });

  it('ao excluir o trabalho, remove a pasta de arquivos', async () => {
    const pasta = path.join(env.upload.dir, 'trabalhos', String(trabalho.id));
    expect(fs.existsSync(pasta)).toBe(true);
    const res = await api().delete(`${BASE}/admin/trabalhos/${trabalho.id}`).set(bearer(admin));
    expect(res.status).toBe(204);
    expect(fs.existsSync(pasta)).toBe(false);
    trabalho = null;
  });
});
