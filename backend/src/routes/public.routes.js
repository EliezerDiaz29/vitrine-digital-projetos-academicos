import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import PublicController from '../controllers/PublicController.js';
import validate from '../middlewares/validate.js';
import { contatoRules } from '../validators/contatoValidator.js';
import env from '../config/env.js';

const router = Router();

router.get('/resumo', PublicController.resumo);
router.get('/trabalhos', PublicController.trabalhos);
router.get('/trabalhos/:slug', PublicController.trabalho);
router.get('/areas', PublicController.areas);
router.get('/edicoes', PublicController.edicoes);
router.get('/filtros', PublicController.filtros);
router.get('/autores', PublicController.autores);
router.get('/instituicoes', PublicController.instituicoes);

// Evita spam no formulário de contato.
const contatoLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: env.isTest ? 1000 : 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Muitas mensagens enviadas. Tente novamente mais tarde.' },
});

router.post('/contatos', contatoLimiter, validate(contatoRules), PublicController.criarContato);

export default router;
