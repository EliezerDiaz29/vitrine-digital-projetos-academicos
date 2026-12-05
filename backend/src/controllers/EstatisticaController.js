import { indicadores } from '../services/estatisticaService.js';
import { ok } from '../utils/http.js';

export default {
  /** GET /admin/estatisticas */
  async index(req, res) {
    ok(res, await indicadores());
  },
};
