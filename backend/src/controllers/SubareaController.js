/** Cadastro de subáreas, sempre ligadas a uma área. */
import { Subarea, Area } from '../models/index.js';
import crudFactory from './crudFactory.js';
import slugify from '../utils/slugify.js';

// Permite filtrar por área.
export default crudFactory(Subarea, {
  label: 'Subárea',
  feminino: true,
  fields: ['nome', 'area_id'],
  include: () => [{ model: Area, as: 'area', attributes: ['id', 'nome', 'cor'] }],
  filters: (query) => (query.area_id ? { area_id: Number(query.area_id) } : {}),
  // Atualiza o slug somente quando o nome muda.
  async prepare(dados, { registro } = {}) {
    if (dados.nome && dados.nome !== registro?.nome) dados.slug = slugify(dados.nome);
    return dados;
  },
});
