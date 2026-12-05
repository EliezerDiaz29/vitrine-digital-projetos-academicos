/** Rotas da área administrativa (prefixo /api/v1/admin). */
import { Router } from 'express';
import { autenticar, autorizar } from '../middlewares/auth.js';
import validate from '../middlewares/validate.js';
import { idParam } from '../validators/common.js';
import { trabalhoRules, patchTrabalhoRules } from '../validators/trabalhoValidator.js';
import TrabalhoController from '../controllers/TrabalhoController.js';
import AreaController from '../controllers/AreaController.js';
import SubareaController from '../controllers/SubareaController.js';
import EdicaoController from '../controllers/EdicaoController.js';
import InstituicaoController from '../controllers/InstituicaoController.js';
import CursoController from '../controllers/CursoController.js';
import AutorController from '../controllers/AutorController.js';
import OrientadorController from '../controllers/OrientadorController.js';
import UsuarioController from '../controllers/UsuarioController.js';
import PalavraChaveController from '../controllers/PalavraChaveController.js';
import ContatoController from '../controllers/ContatoController.js';
import EstatisticaController from '../controllers/EstatisticaController.js';
import ArquivoController from '../controllers/ArquivoController.js';
import { upload, MAX_ARQUIVOS_POR_ENVIO } from '../config/upload.js';
import { arquivoIdParam, arquivoUploadRules, arquivoPatchRules } from '../validators/arquivoValidator.js';
import { usuarioCreateRules, usuarioUpdateRules } from '../validators/usuarioValidator.js';
import {
  areaRules,
  subareaRules,
  edicaoRules,
  instituicaoRules,
  cursoRules,
  autorRules,
  orientadorRules,
  palavraChaveRules,
  contatoPatchRules,
} from '../validators/catalogoValidator.js';

const router = Router();

// Toda a área administrativa exige autenticação (RF31 / CA07).
router.use(autenticar);

// Dois níveis de acesso: somente administrador ou toda a equipe.
const admin = autorizar('admin');
const equipe = autorizar('admin', 'editor');

// Indicadores do painel (RF41).
router.get('/estatisticas', equipe, EstatisticaController.index);

// Trabalhos - editores cadastram, editam e publicam; somente admin exclui (RN09).
router.get('/trabalhos', equipe, TrabalhoController.index);
router.get('/trabalhos/:id', equipe, validate(idParam), TrabalhoController.show);
router.post('/trabalhos', equipe, validate(trabalhoRules), TrabalhoController.store);
router.put('/trabalhos/:id', equipe, validate([...idParam, ...trabalhoRules]), TrabalhoController.update);
router.patch('/trabalhos/:id', equipe, validate([...idParam, ...patchTrabalhoRules]), TrabalhoController.patch);
router.delete('/trabalhos/:id', admin, validate(idParam), TrabalhoController.destroy);

// Arquivos do trabalho (imagens e PDFs) - sub-recurso (RF39).
const arquivoPath = '/trabalhos/:id/arquivos/:arquivoId';
router.get('/trabalhos/:id/arquivos', equipe, validate(idParam), ArquivoController.index);
router.post(
  '/trabalhos/:id/arquivos',
  equipe,
  upload.array('arquivos', MAX_ARQUIVOS_POR_ENVIO),
  validate([...idParam, ...arquivoUploadRules]),
  ArquivoController.store,
);
router.patch(arquivoPath, equipe, validate([...idParam, ...arquivoIdParam, ...arquivoPatchRules]), ArquivoController.patch);
router.delete(arquivoPath, equipe, validate([...idParam, ...arquivoIdParam]), ArquivoController.destroy);

/**
 * Registra as rotas CRUD de um recurso.
 * Leitura liberada para toda a equipe (necessária nos formulários);
 * escrita restrita aos papéis informados.
 */
function recurso(caminho, controller, rules, escrita = admin, { leitura = equipe, updateRules = rules } = {}) {
  router.get(caminho, leitura, controller.index);
  router.get(`${caminho}/:id`, leitura, validate(idParam), controller.show);
  router.post(caminho, escrita, validate(rules), controller.store);
  router.put(`${caminho}/:id`, escrita, validate([...idParam, ...updateRules]), controller.update);
  router.delete(`${caminho}/:id`, escrita, validate(idParam), controller.destroy);
}

// Categorias e edições - somente administradores (RF36, RF42, RF43).
recurso('/areas', AreaController, areaRules);
recurso('/subareas', SubareaController, subareaRules);
recurso('/edicoes', EdicaoController, edicaoRules);

// Instituições e cursos - somente administradores (RF37).
recurso('/instituicoes', InstituicaoController, instituicaoRules);
recurso('/cursos', CursoController, cursoRules);

// Autores e orientadores - toda a equipe pode cadastrar ao montar um trabalho (RF38).
recurso('/autores', AutorController, autorRules, equipe);
recurso('/orientadores', OrientadorController, orientadorRules, equipe);
recurso('/palavras-chave', PalavraChaveController, palavraChaveRules, equipe);

// Usuários - somente administradores, inclusive para leitura.
recurso('/usuarios', UsuarioController, usuarioCreateRules, admin, { leitura: admin, updateRules: usuarioUpdateRules });

// Mensagens de contato - somente administradores.
router.get('/contatos', admin, ContatoController.index);
router.get('/contatos/:id', admin, validate(idParam), ContatoController.show);
router.patch('/contatos/:id', admin, validate([...idParam, ...contatoPatchRules]), ContatoController.patch);
router.delete('/contatos/:id', admin, validate(idParam), ContatoController.destroy);

export default router;
