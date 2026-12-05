import * as trabalhoService from '../services/trabalhoService.js';

export default {
  async index(req, res) {
    res.json(await trabalhoService.listarTrabalhosAdmin(req.query));
  },

  async show(req, res) {
    res.json(await trabalhoService.obterTrabalhoAdmin(req.params.id));
  },

  async store(req, res) {
    res.status(201).json(await trabalhoService.criarTrabalho(req.body, req.usuario));
  },

  async update(req, res) {
    res.json(await trabalhoService.atualizarTrabalho(req.params.id, req.body, req.usuario));
  },

  async situacao(req, res) {
    res.json(await trabalhoService.alterarSituacao(req.params.id, req.body.situacao, req.usuario));
  },

  async destaque(req, res) {
    res.json(await trabalhoService.alternarDestaque(req.params.id, req.usuario));
  },

  async destroy(req, res) {
    await trabalhoService.excluirTrabalho(req.params.id);
    res.status(204).end();
  },
};
