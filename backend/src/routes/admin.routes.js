import { Router } from 'express';
import { autenticar, autorizar } from '../middlewares/auth.js';
import validate from '../middlewares/validate.js';
import { idParam } from '../validators/common.js';
import { trabalhoRules, situacaoRules } from '../validators/trabalhoValidator.js';
import TrabalhoController from '../controllers/TrabalhoController.js';

const router = Router();

// Toda a área administrativa exige autenticação (RF31 / CA07).
router.use(autenticar);

const admin = autorizar('admin');
const equipe = autorizar('admin', 'editor');

// Trabalhos — editores cadastram, editam e publicam; somente admin exclui (RN09).
router.get('/trabalhos', equipe, TrabalhoController.index);
router.get('/trabalhos/:id', equipe, validate(idParam), TrabalhoController.show);
router.post('/trabalhos', equipe, validate(trabalhoRules), TrabalhoController.store);
router.put('/trabalhos/:id', equipe, validate([...idParam, ...trabalhoRules]), TrabalhoController.update);
router.patch('/trabalhos/:id/situacao', equipe, validate([...idParam, ...situacaoRules]), TrabalhoController.situacao);
router.patch('/trabalhos/:id/destaque', equipe, validate(idParam), TrabalhoController.destaque);
router.delete('/trabalhos/:id', admin, validate(idParam), TrabalhoController.destroy);

export default router;
