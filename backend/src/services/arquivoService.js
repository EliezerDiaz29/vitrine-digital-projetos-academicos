/** Envio, otimização e remoção de imagens e PDFs. */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import env from '../config/env.js';
import { MIME_IMAGENS } from '../config/upload.js';
import { Arquivo, Trabalho } from '../models/index.js';
import AppError from '../utils/AppError.js';

// Sem cache de arquivos no libvips: evita travar arquivos no Windows (EBUSY ao excluir).
sharp.cache(false);

// Larguras, em pixels, da imagem principal e da miniatura.
const LARGURA_MAXIMA = 1600;
const LARGURA_MINIATURA = 480;

// Cada trabalho tem sua pasta e os arquivos recebem nomes aleatórios.
const pastaDoTrabalho = (trabalhoId) => path.join('trabalhos', String(trabalhoId));
const absoluto = (relativo) => path.join(env.upload.dir, relativo);
const nomeAleatorio = () => crypto.randomUUID();

// Cria a pasta de destino se ainda não existir.
async function garantirPasta(relativo) {
  await fs.mkdir(absoluto(relativo), { recursive: true });
}

/** Redimensiona e converte para WebP, gerando também uma miniatura. */
export async function otimizarImagem(buffer, destinoRelativo) {
  // Lê os metadados para recusar conteúdo que não seja imagem; rotate() corrige fotos de celular.
  let imagem;
  try {
    imagem = sharp(buffer, { animated: false }).rotate();
    await imagem.metadata();
  } catch {
    throw AppError.badRequest('Imagem inválida ou corrompida.');
  }
  // Gera a versão grande e a miniatura em WebP.
  const nome = nomeAleatorio();
  const caminho = path.join(destinoRelativo, `${nome}.webp`);
  const miniatura = path.join(destinoRelativo, `${nome}-thumb.webp`);

  const info = await imagem
    .clone()
    .resize({ width: LARGURA_MAXIMA, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(absoluto(caminho));
  await imagem
    .clone()
    .resize({ width: LARGURA_MINIATURA, withoutEnlargement: true })
    .webp({ quality: 70 })
    .toFile(absoluto(miniatura));

  return { caminho, miniatura, tamanho: info.size, mime_type: 'image/webp' };
}

// Grava o PDF depois de conferir o conteúdo.
async function salvarPdf(buffer, destinoRelativo) {
  // Confere a assinatura real do arquivo, não apenas o mimetype informado.
  if (buffer.subarray(0, 5).toString() !== '%PDF-') {
    throw AppError.badRequest('O arquivo enviado não é um PDF válido.');
  }
  const caminho = path.join(destinoRelativo, `${nomeAleatorio()}.pdf`);
  await fs.writeFile(absoluto(caminho), buffer);
  return { caminho, miniatura: null, tamanho: buffer.length, mime_type: 'application/pdf' };
}

// Tentativas extras de exclusão por causa de bloqueios do Windows.
const OPCOES_RM = { force: true, maxRetries: 5, retryDelay: 100 };

/** Remove os arquivos físicos. Falhas são registradas, mas não interrompem a operação. */
async function removerFisico(arquivo) {
  for (const relativo of [arquivo.caminho, arquivo.miniatura].filter(Boolean)) {
    try {
      // eslint-disable-next-line no-await-in-loop
      await fs.rm(absoluto(relativo), OPCOES_RM);
    } catch (error) {
      if (!env.isTest) console.warn(`[upload] não foi possível remover ${relativo}: ${error.code}`);
    }
  }
}

// Garante que o trabalho existe.
async function buscarTrabalho(trabalhoId) {
  const trabalho = await Trabalho.findByPk(trabalhoId, { attributes: ['id', 'titulo'] });
  if (!trabalho) throw AppError.notFound('Trabalho não encontrado.');
  return trabalho;
}

// Imagens e documentos na ordem de exibição.
export async function listar(trabalhoId) {
  await buscarTrabalho(trabalhoId);
  return Arquivo.findAll({ where: { trabalho_id: trabalhoId }, order: [['tipo', 'ASC'], ['ordem', 'ASC'], ['id', 'ASC']] });
}

/** Salva os arquivos enviados (RF39). Em caso de erro, remove o que já foi gravado. */
export async function enviar(trabalhoId, arquivos, { legenda, texto_alternativo } = {}) {
  const trabalho = await buscarTrabalho(trabalhoId);
  if (!arquivos?.length) throw AppError.badRequest('Nenhum arquivo enviado.');

  // Os novos arquivos entram no fim da ordenação.
  const pasta = pastaDoTrabalho(trabalho.id);
  await garantirPasta(pasta);

  const ultimaOrdem = (await Arquivo.max('ordem', { where: { trabalho_id: trabalho.id } })) || 0;
  const gravados = [];
  try {
    for (const [index, arquivo] of arquivos.entries()) {
      const ehImagem = MIME_IMAGENS.includes(arquivo.mimetype);
      // eslint-disable-next-line no-await-in-loop
      const salvo = ehImagem ? await otimizarImagem(arquivo.buffer, pasta) : await salvarPdf(arquivo.buffer, pasta);
      gravados.push({
        ...salvo,
        trabalho_id: trabalho.id,
        tipo: ehImagem ? 'imagem' : 'documento',
        nome_original: arquivo.originalname.slice(0, 255),
        legenda: legenda || null,
        // Texto alternativo padrão garante acessibilidade (RNF11).
        texto_alternativo: ehImagem ? texto_alternativo || `Imagem do trabalho "${trabalho.titulo}"` : null,
        ordem: ultimaOrdem + index + 1,
      });
    }
    return await Arquivo.bulkCreate(gravados);
  // Desfaz as gravações em disco quando algo falha no meio do lote.
  } catch (error) {
    await Promise.all(gravados.map(removerFisico));
    throw error;
  }
}

// Só encontra o arquivo se ele pertencer ao trabalho informado.
async function buscarArquivo(trabalhoId, arquivoId) {
  const arquivo = await Arquivo.findOne({ where: { id: arquivoId, trabalho_id: trabalhoId } });
  if (!arquivo) throw AppError.notFound('Arquivo não encontrado.');
  return arquivo;
}

// Altera apenas os metadados editáveis.
export async function atualizar(trabalhoId, arquivoId, dados) {
  const arquivo = await buscarArquivo(trabalhoId, arquivoId);
  const campos = {};
  for (const campo of ['legenda', 'texto_alternativo', 'ordem']) {
    if (dados[campo] !== undefined) campos[campo] = dados[campo];
  }
  await arquivo.update(campos);
  return arquivo;
}

// Apaga do banco e do disco.
export async function remover(trabalhoId, arquivoId) {
  const arquivo = await buscarArquivo(trabalhoId, arquivoId);
  await arquivo.destroy();
  await removerFisico(arquivo);
}

/** Remove a pasta inteira de um trabalho excluído. */
export async function removerPastaDoTrabalho(trabalhoId) {
  try {
    await fs.rm(absoluto(pastaDoTrabalho(trabalhoId)), { ...OPCOES_RM, recursive: true });
  } catch (error) {
    if (!env.isTest) console.warn(`[upload] não foi possível remover a pasta do trabalho ${trabalhoId}: ${error.code}`);
  }
}
