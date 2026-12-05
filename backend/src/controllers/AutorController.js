import { sequelize, Autor, Curso } from '../models/index.js';
import crudFactory from './crudFactory.js';

export default crudFactory(Autor, {
  label: 'Autor',
  fields: ['nome', 'email', 'curso_id'],
  searchFields: ['nome', 'email'],
  include: () => [{ model: Curso, as: 'curso', attributes: ['id', 'nome'] }],
  filters: (query) => (query.curso_id ? { curso_id: Number(query.curso_id) } : {}),
  attributes: () => ({
    include: [[sequelize.literal('(SELECT COUNT(*) FROM trabalho_autores ta WHERE ta.autor_id = Autor.id)'), 'total_trabalhos']],
  }),
});
