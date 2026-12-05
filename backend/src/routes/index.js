/** Roteador principal da API (prefixo /api/v1). */
import { Router } from 'express';
import authRoutes from './auth.routes.js';
import publicRoutes from './public.routes.js';
import adminRoutes from './admin.routes.js';

const router = Router();

// Verificação de disponibilidade, usada em monitoramento e testes.
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Sessão, vitrine pública e área administrativa.
router.use('/', authRoutes);
router.use('/public', publicRoutes);
router.use('/admin', adminRoutes);

export default router;
