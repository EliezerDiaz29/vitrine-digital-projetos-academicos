/** Regras de recebimento de arquivos (multer). */
import multer from 'multer';
import env from './env.js';
import AppError from '../utils/AppError.js';

// Tipos aceitos e limite de arquivos por envio.
export const MIME_IMAGENS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const MIME_DOCUMENTOS = ['application/pdf'];
export const MAX_ARQUIVOS_POR_ENVIO = 10;

/**
 * Os arquivos ficam em memória para que as imagens sejam otimizadas
 * pelo sharp antes de serem gravadas em disco (RNF10).
 */
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.upload.maxSizeMb * 1024 * 1024, files: MAX_ARQUIVOS_POR_ENVIO },
  fileFilter(req, file, callback) {
    if ([...MIME_IMAGENS, ...MIME_DOCUMENTOS].includes(file.mimetype)) return callback(null, true);
    return callback(AppError.badRequest(`Tipo de arquivo não permitido: ${file.originalname}. Envie JPG, PNG, WEBP, GIF ou PDF.`));
  },
});
