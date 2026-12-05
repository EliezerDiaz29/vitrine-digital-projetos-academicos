/** Rotas de sessão e perfil do usuário. */
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import AuthController from '../controllers/AuthController.js';
import validate from '../middlewares/validate.js';
import { autenticar } from '../middlewares/auth.js';
import { loginRules, alterarSenhaRules } from '../validators/authValidator.js';
import env from '../config/env.js';

const router = Router();

// Limita tentativas de login para dificultar ataques de força bruta.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isTest ? 1000 : 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Muitas tentativas de login. Tente novamente em alguns minutos.' },
});

// Login (público) e rotas do próprio usuário (exigem token).
router.post('/sessoes', loginLimiter, validate(loginRules), AuthController.criarSessao);
router.post('/sessoes/renovacao', autenticar, AuthController.renovarSessao);
router.get('/perfil', autenticar, AuthController.perfil);
router.patch('/perfil/senha', autenticar, validate(alterarSenhaRules), AuthController.alterarSenha);

export default router;
