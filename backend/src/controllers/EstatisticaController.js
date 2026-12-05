/** Indicadores do painel administrativo. */
import { indicadores } from '../services/estatisticaService.js';
import { ok } from '../utils/http.js';

// Apenas leitura.
export default {
  /** GET /admin/estatisticas */
  async index(req, res) {
    ok(res, await indicadores());
  },
};
