import { sequelize, Area, Subarea } from '../models/index.js';
import crudFactory from './crudFactory.js';
import { uniqueSlug } from '../utils/slugify.js';

export default crudFactory(Area, {
  label: 'Área',
  feminino: true,
  fields: ['nome', 'descricao', 'cor', 'icone'],
  searchFields: ['nome', 'descricao'],
  include: () => [{ model: Subarea, as: 'subareas', separate: true, order: [['nome', 'ASC']] }],
  attributes: () => ({
    include: [[sequelize.literal('(SELECT COUNT(*) FROM trabalhos t WHERE t.area_id = Area.id)'), 'total_trabalhos']],
  }),
  async prepare(dados, { registro }) {
    if (dados.nome) dados.slug = await uniqueSlug(Area, dados.nome, { ignoreId: registro?.id });
    return dados;
  },
});
