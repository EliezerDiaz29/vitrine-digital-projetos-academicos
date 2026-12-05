/** Gerenciamento dos trabalhos acadêmicos; as regras ficam em trabalhoService. */
import * as trabalhoService from '../services/trabalhoService.js';
import { ok, created, noContent } from '../utils/http.js';

// Cada método traduz a requisição HTTP em uma chamada ao serviço.
export default {
  /** GET /admin/trabalhos */
  async index(req, res) {
    const { data, meta } = await trabalhoService.listarTrabalhosAdmin(req.query);
    ok(res, data, meta);
  },

  /** GET /admin/trabalhos/:id */
  async show(req, res) {
    ok(res, await trabalhoService.obterTrabalhoAdmin(req.params.id));
  },

  /** POST /admin/trabalhos */
  async store(req, res) {
    const trabalho = await trabalhoService.criarTrabalho(req.body, req.usuario);
    created(res, `${req.baseUrl}/trabalhos/${trabalho.id}`, trabalho);
  },

  /** PUT /admin/trabalhos/:id - substituição completa. */
  async update(req, res) {
    ok(res, await trabalhoService.atualizarTrabalho(req.params.id, req.body, req.usuario));
  },

  /** PATCH /admin/trabalhos/:id - atualização parcial (situação e/ou destaque). */
  async patch(req, res) {
    ok(res, await trabalhoService.atualizarParcial(req.params.id, req.body, req.usuario));
  },

  /** DELETE /admin/trabalhos/:id */
  async destroy(req, res) {
    await trabalhoService.excluirTrabalho(req.params.id);
    noContent(res);
  },
};
