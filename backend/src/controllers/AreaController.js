/** Cadastro das áreas do conhecimento (RF36). */
import { sequelize, Area, Subarea } from '../models/index.js';
import crudFactory from './crudFactory.js';
import { uniqueSlug } from '../utils/slugify.js';

// Cada área traz suas subáreas e o total de trabalhos.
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
    // Só gera novo slug quando o nome muda (mantém estáveis os links já publicados).
    if (dados.nome && dados.nome !== registro?.nome) dados.slug = await uniqueSlug(Area, dados.nome, { ignoreId: registro?.id });
    return dados;
  },
});
