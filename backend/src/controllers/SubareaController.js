import { Subarea, Area } from '../models/index.js';
import crudFactory from './crudFactory.js';
import slugify from '../utils/slugify.js';

export default crudFactory(Subarea, {
  label: 'Subárea',
  feminino: true,
  fields: ['nome', 'area_id'],
  include: () => [{ model: Area, as: 'area', attributes: ['id', 'nome', 'cor'] }],
  filters: (query) => (query.area_id ? { area_id: Number(query.area_id) } : {}),
  async prepare(dados, { registro } = {}) {
    if (dados.nome && dados.nome !== registro?.nome) dados.slug = slugify(dados.nome);
    return dados;
  },
});
