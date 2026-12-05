import { sequelize, Curso, Instituicao } from '../models/index.js';
import crudFactory from './crudFactory.js';

export default crudFactory(Curso, {
  label: 'Curso',
  fields: ['nome', 'nivel', 'instituicao_id'],
  include: () => [{ model: Instituicao, as: 'instituicao', attributes: ['id', 'nome', 'sigla'] }],
  filters: (query) => (query.instituicao_id ? { instituicao_id: Number(query.instituicao_id) } : {}),
  attributes: () => ({
    include: [[sequelize.literal('(SELECT COUNT(*) FROM trabalhos t WHERE t.curso_id = Curso.id)'), 'total_trabalhos']],
  }),
});
