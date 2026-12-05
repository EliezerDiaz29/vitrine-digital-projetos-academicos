import * as publicService from '../services/publicService.js';
import { edicaoAtual } from '../services/trabalhoQueryService.js';

export default {
  async home(req, res) {
    res.json(await publicService.dadosHome());
  },

  async trabalhos(req, res) {
    res.json(await publicService.listarTrabalhosPublicos(req.query));
  },

  async areas(req, res) {
    const edicaoId = /^\d+$/.test(req.query.edicao || '') ? Number(req.query.edicao) : undefined;
    res.json(await publicService.areasComContagem(edicaoId));
  },

  async edicoes(req, res) {
    const [edicoes, atual] = await Promise.all([publicService.edicoesComContagem(), edicaoAtual()]);
    res.json({ data: edicoes, atualId: atual?.id ?? null });
  },

  async filtros(req, res) {
    res.json(await publicService.opcoesFiltros());
  },

  async detalhe(req, res) {
    res.json(await publicService.detalheTrabalhoPublico(req.params.slug));
  },

  async contato(req, res) {
    const resultado = await publicService.registrarContato(req.body);
    res.status(201).json({ message: 'Mensagem enviada com sucesso! Retornaremos em breve.', ...resultado });
  },
};
