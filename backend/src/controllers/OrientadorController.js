/** Cadastro de professores orientadores (RF38). */
import { sequelize, Orientador, Instituicao } from '../models/index.js';
import crudFactory from './crudFactory.js';

// Inclui a instituição e a quantidade de trabalhos orientados.
export default crudFactory(Orientador, {
  label: 'Orientador',
  fields: ['nome', 'email', 'titulacao', 'instituicao_id'],
  searchFields: ['nome', 'email'],
  include: () => [{ model: Instituicao, as: 'instituicao', attributes: ['id', 'nome', 'sigla'] }],
  attributes: () => ({
    include: [
      [
        sequelize.literal('(SELECT COUNT(*) FROM trabalho_orientadores tor WHERE tor.orientador_id = Orientador.id)'),
        'total_trabalhos',
      ],
    ],
  }),
});
