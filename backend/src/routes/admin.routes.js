import { Router } from 'express';
import { autenticar, autorizar } from '../middlewares/auth.js';
import validate from '../middlewares/validate.js';
import { idParam } from '../validators/common.js';
import { trabalhoRules, situacaoRules } from '../validators/trabalhoValidator.js';
import TrabalhoController from '../controllers/TrabalhoController.js';
import AreaController from '../controllers/AreaController.js';
import SubareaController from '../controllers/SubareaController.js';
import EdicaoController from '../controllers/EdicaoController.js';
import { areaRules, subareaRules, edicaoRules } from '../validators/catalogoValidator.js';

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

/**
 * Registra as rotas CRUD de um recurso.
 * Leitura liberada para toda a equipe (necessária nos formulários);
 * escrita restrita aos papéis informados.
 */
function recurso(caminho, controller, rules, escrita = admin) {
  router.get(caminho, equipe, controller.index);
  router.get(`${caminho}/:id`, equipe, validate(idParam), controller.show);
  router.post(caminho, escrita, validate(rules), controller.store);
  router.put(`${caminho}/:id`, escrita, validate([...idParam, ...rules]), controller.update);
  router.delete(`${caminho}/:id`, escrita, validate(idParam), controller.destroy);
}

// Categorias e edições — somente administradores (RF36, RF42, RF43).
recurso('/areas', AreaController, areaRules);
recurso('/subareas', SubareaController, subareaRules);
recurso('/edicoes', EdicaoController, edicaoRules);

export default router;
