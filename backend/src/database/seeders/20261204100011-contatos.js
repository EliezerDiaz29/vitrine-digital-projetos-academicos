/** Mensagens de contato de exemplo. */
import { CONTATOS } from '../seed-data/dados.js';

/** Mensagens de contato de exemplo. */
export default {
  // Insere os registros no banco.
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'contatos',
      CONTATOS.map((c) => ({ ...c, created_at: agora, updated_at: agora })),
    );
  },

  // Remove os registros inseridos por este seeder.
  async down(queryInterface) {
    await queryInterface.bulkDelete('contatos', null, {});
  },
};
