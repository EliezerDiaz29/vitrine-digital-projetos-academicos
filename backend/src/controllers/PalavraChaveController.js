/** Cadastro de palavras-chave. */
import { sequelize, PalavraChave } from '../models/index.js';
import crudFactory from './crudFactory.js';

// Ordenadas pelo termo, com a quantidade de trabalhos que usam cada uma.
export default crudFactory(PalavraChave, {
  label: 'Palavra-chave',
  feminino: true,
  fields: ['termo'],
  searchFields: ['termo'],
  order: [['termo', 'ASC']],
  attributes: () => ({
    include: [
      [
        sequelize.literal('(SELECT COUNT(*) FROM trabalho_palavras tp WHERE tp.palavra_chave_id = PalavraChave.id)'),
        'total_trabalhos',
      ],
    ],
  }),
});
