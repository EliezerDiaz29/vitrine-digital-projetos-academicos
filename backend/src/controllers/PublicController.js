import * as publicService from '../services/publicService.js';
import { edicaoAtual } from '../services/trabalhoQueryService.js';
import { ok } from '../utils/http.js';

/** Recursos públicos e somente leitura da vitrine (exceto POST /contatos). */
export default {
  /** GET /public/resumo - dados agregados da página inicial. */
  async resumo(req, res) {
    ok(res, await publicService.dadosHome());
  },

  /** GET /public/trabalhos - listagem paginada e filtrável. */
  async trabalhos(req, res) {
    const { data, meta, contagemPorArea } = await publicService.listarTrabalhosPublicos(req.query);
    ok(res, data, { ...meta, contagemPorArea });
  },

  /** GET /public/trabalhos/:slug */
  async trabalho(req, res) {
    ok(res, await publicService.detalheTrabalhoPublico(req.params.slug));
  },

  /** GET /public/areas */
  async areas(req, res) {
    const edicaoId = /^\d+$/.test(req.query.edicao || '') ? Number(req.query.edicao) : undefined;
    ok(res, await publicService.areasComContagem(edicaoId));
  },

  /** GET /public/edicoes */
  async edicoes(req, res) {
    const [edicoes, atual] = await Promise.all([publicService.edicoesComContagem(), edicaoAtual()]);
    ok(res, edicoes, { atualId: atual?.id ?? null });
  },

  /** GET /public/autores - autores com trabalhos publicados. */
  async autores(req, res) {
    ok(res, await publicService.autoresComContagem());
  },

  /** GET /public/instituicoes - instituições com trabalhos publicados. */
  async instituicoes(req, res) {
    ok(res, await publicService.instituicoesComContagem());
  },

  /** GET /public/filtros - opções disponíveis para os filtros da vitrine. */
  async filtros(req, res) {
    ok(res, await publicService.opcoesFiltros());
  },

  /** POST /public/contatos - registra uma mensagem de contato. */
  async criarContato(req, res) {
    const resultado = await publicService.registrarContato(req.body);
    res.status(201).json({ data: resultado, message: 'Mensagem enviada com sucesso! Retornaremos em breve.' });
  },
};
