import { Router } from 'express';
import PublicController from '../controllers/PublicController.js';

const router = Router();

router.get('/home', PublicController.home);
router.get('/trabalhos', PublicController.trabalhos);
router.get('/areas', PublicController.areas);
router.get('/edicoes', PublicController.edicoes);
router.get('/filtros', PublicController.filtros);

export default router;
