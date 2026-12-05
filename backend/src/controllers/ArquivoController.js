import * as arquivoService from '../services/arquivoService.js';
import { ok, noContent } from '../utils/http.js';

/** Sub-recurso REST: /admin/trabalhos/:id/arquivos */
export default {
  // Lista os arquivos do trabalho.
  async index(req, res) {
    ok(res, await arquivoService.listar(req.params.id));
  },

  /** POST multipart/form-data com o campo "arquivos" (até 10 arquivos). */
  async store(req, res) {
    const arquivos = await arquivoService.enviar(req.params.id, req.files, req.body);
    res.status(201).location(`${req.baseUrl}/trabalhos/${req.params.id}/arquivos`).json({ data: arquivos });
  },

  // Altera legenda, texto alternativo ou ordem.
  async patch(req, res) {
    ok(res, await arquivoService.atualizar(req.params.id, req.params.arquivoId, req.body));
  },

  // Remove o registro e o arquivo físico.
  async destroy(req, res) {
    await arquivoService.remover(req.params.id, req.params.arquivoId);
    noContent(res);
  },
};
