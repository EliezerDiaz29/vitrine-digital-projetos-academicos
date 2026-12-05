/**
 * Gera localmente as imagens e PDFs de demonstração (sem depender de internet).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

sharp.cache(false);

// Evita que caracteres do título quebrem o SVG.
const escaparXml = (texto) =>
  String(texto).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]);

/** Quebra um texto em linhas de até `max` caracteres. */
function quebrarLinhas(texto, max) {
  const linhas = [];
  let atual = '';
  for (const palavra of String(texto).split(/\s+/)) {
    if ((`${atual} ${palavra}`).trim().length > max) {
      if (atual) linhas.push(atual);
      atual = palavra;
    } else {
      atual = `${atual} ${palavra}`.trim();
    }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

/** Clareia/escurece uma cor hexadecimal. */
function ajustarCor(hex, fator) {
  const n = Number.parseInt(hex.slice(1), 16);
  const canal = (v) => Math.max(0, Math.min(255, Math.round(v + (fator > 0 ? (255 - v) * fator : v * fator))));
  const r = canal((n >> 16) & 255);
  const g = canal((n >> 8) & 255);
  const b = canal(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/** SVG decorativo com gradiente, formas geométricas e o título do trabalho. */
function svgCapa({ titulo, area, cor, variante }) {
  const largura = 1200;
  const altura = 800;
  const escura = ajustarCor(cor, -0.45);
  const clara = ajustarCor(cor, 0.35);
  const linhas = quebrarLinhas(titulo, 26).slice(0, 4);
  const formas = [
    `<circle cx="${980 - variante * 90}" cy="${170 + variante * 60}" r="${190 + variante * 25}" fill="${clara}" fill-opacity="0.25"/>`,
    `<rect x="${760 + variante * 40}" y="${430 - variante * 30}" width="320" height="320" rx="48" transform="rotate(${18 + variante * 14} 920 590)" fill="#F7941D" fill-opacity="0.35"/>`,
    `<polygon points="120,${690 - variante * 40} 330,${560 - variante * 20} 360,${790}" fill="#ffffff" fill-opacity="0.08"/>`,
  ].join('');

  const texto = linhas
    .map(
      (linha, i) =>
        `<text x="80" y="${330 + i * 78}" font-family="Segoe UI, Arial, sans-serif" font-size="62" font-weight="700" fill="#ffffff">${escaparXml(linha)}</text>`,
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${cor}"/>
      <stop offset="100%" stop-color="${escura}"/>
    </linearGradient>
    <pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="2" fill="#ffffff" fill-opacity="0.12"/>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <rect width="100%" height="100%" fill="url(#p)"/>
  ${formas}
  <rect x="80" y="170" rx="22" width="${Math.min(620, 40 + area.length * 19)}" height="56" fill="#ffffff" fill-opacity="0.18"/>
  <text x="104" y="208" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="600" fill="#ffffff">${escaparXml(area)}</text>
  ${texto}
  <text x="80" y="740" font-family="Segoe UI, Arial, sans-serif" font-size="26" fill="#ffffff" fill-opacity="0.8">Mostra de Projetos Acadêmicos, Senac</text>
</svg>`;
}

/**
 * Gera imagem WebP (1200px) + miniatura (480px) e devolve os metadados.
 * `pastaRelativa` é relativa ao diretório de uploads.
 */
export async function gerarImagem(uploadDir, pastaRelativa, nomeBase, dados) {
  await fs.mkdir(path.join(uploadDir, pastaRelativa), { recursive: true });
  const svg = Buffer.from(svgCapa(dados));
  const caminho = path.join(pastaRelativa, `${nomeBase}.webp`).replace(/\\/g, '/');
  const miniatura = path.join(pastaRelativa, `${nomeBase}-thumb.webp`).replace(/\\/g, '/');
  const info = await sharp(svg).webp({ quality: 80 }).toFile(path.join(uploadDir, caminho));
  await sharp(svg).resize({ width: 480 }).webp({ quality: 70 }).toFile(path.join(uploadDir, miniatura));
  return { caminho, miniatura, tamanho: info.size, mime_type: 'image/webp' };
}

/** Converte texto para bytes Latin-1 escapando caracteres especiais do PDF. */
const textoPdf = (t) => String(t).replace(/[\\()]/g, (c) => `\\${c}`);

/**
 * Gera um PDF simples (pôster de uma página, A4) com título, autores e resumo,
 * usando apenas fontes padrão do PDF (Helvetica / WinAnsiEncoding).
 */
export async function gerarPdf(uploadDir, pastaRelativa, nomeBase, { titulo, area, autores, orientador, resumo, edicao }) {
  await fs.mkdir(path.join(uploadDir, pastaRelativa), { recursive: true });

  const comandos = [];
  const escrever = (texto, x, y, tamanho, fonte = 'F1', cor = '0 0 0') =>
    comandos.push(`BT /${fonte} ${tamanho} Tf ${cor} rg ${x} ${y} Td (${textoPdf(texto)}) Tj ET`);

  // Faixa superior com a cor institucional.
  comandos.push('0 0.29 0.553 rg 0 742 595 100 re f');
  comandos.push('0.969 0.58 0.114 rg 0 736 595 6 re f');
  escrever('MOSTRA DE PROJETOS ACADÊMICOS - SENAC', 40, 800, 12, 'F2', '1 1 1');
  escrever(edicao, 40, 778, 10, 'F1', '1 1 1');

  let y = 700;
  for (const linha of quebrarLinhas(titulo, 48)) {
    escrever(linha, 40, y, 20, 'F2', '0 0.29 0.553');
    y -= 26;
  }
  y -= 8;
  escrever(`Área: ${area}`, 40, y, 11, 'F2');
  y -= 18;
  for (const linha of quebrarLinhas(`Autores: ${autores}`, 90)) {
    escrever(linha, 40, y, 10);
    y -= 14;
  }
  escrever(`Orientação: ${orientador}`, 40, y, 10);
  y -= 30;
  escrever('Resumo', 40, y, 14, 'F2', '0.969 0.58 0.114');
  y -= 20;
  for (const linha of quebrarLinhas(resumo, 92)) {
    escrever(linha, 40, y, 11);
    y -= 16;
  }
  escrever('Documento gerado automaticamente para demonstração da Vitrine Digital.', 40, 40, 8, 'F1', '0.4 0.4 0.4');

  const conteudo = Buffer.from(comandos.join('\n'), 'latin1');
  const objetos = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    null, // stream de conteúdo
  ];

  const partes = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')];
  const offsets = [];
  let tamanho = partes[0].length;
  objetos.forEach((obj, index) => {
    offsets.push(tamanho);
    const corpo =
      obj === null
        ? Buffer.concat([
            Buffer.from(`${index + 1} 0 obj\n<< /Length ${conteudo.length} >>\nstream\n`, 'latin1'),
            conteudo,
            Buffer.from('\nendstream\nendobj\n', 'latin1'),
          ])
        : Buffer.from(`${index + 1} 0 obj\n${obj}\nendobj\n`, 'latin1');
    partes.push(corpo);
    tamanho += corpo.length;
  });
  const xref = [
    'xref',
    `0 ${objetos.length + 1}`,
    '0000000000 65535 f ',
    ...offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n `),
    'trailer',
    `<< /Size ${objetos.length + 1} /Root 1 0 R >>`,
    'startxref',
    String(tamanho),
    '%%EOF',
  ].join('\n');
  partes.push(Buffer.from(`${xref}\n`, 'latin1'));

  const buffer = Buffer.concat(partes);
  const caminho = path.join(pastaRelativa, `${nomeBase}.pdf`).replace(/\\/g, '/');
  await fs.writeFile(path.join(uploadDir, caminho), buffer);
  return { caminho, miniatura: null, tamanho: buffer.length, mime_type: 'application/pdf' };
}
