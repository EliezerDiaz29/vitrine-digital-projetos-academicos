/** Cadastro de instituições (RF37). */
import { sequelize, Instituicao } from '../models/index.js';
import crudFactory from './crudFactory.js';

// Inclui totais de cursos e trabalhos.
export default crudFactory(Instituicao, {
  label: 'Instituição',
  feminino: true,
  fields: ['nome', 'sigla', 'cidade', 'estado', 'site'],
  searchFields: ['nome', 'sigla', 'cidade'],
  attributes: () => ({
    include: [
      [sequelize.literal('(SELECT COUNT(*) FROM cursos c WHERE c.instituicao_id = Instituicao.id)'), 'total_cursos'],
      [sequelize.literal('(SELECT COUNT(*) FROM trabalhos t WHERE t.instituicao_id = Instituicao.id)'), 'total_trabalhos'],
    ],
  }),
  // A sigla do estado é sempre gravada em maiúsculas.
  async prepare(dados) {
    if (dados.estado) dados.estado = String(dados.estado).toUpperCase();
    return dados;
  },
});
