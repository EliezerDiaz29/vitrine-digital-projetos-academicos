/** Professores fictícios para a demonstração. */
import { ORIENTADORES } from '../seed-data/dados.js';

/** Professores orientadores. */
export default {
  // Insere os registros no banco.
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'orientadores',
      ORIENTADORES.map((o) => ({ ...o, created_at: agora, updated_at: agora })),
    );
  },

  // Remove os registros inseridos por este seeder.
  async down(queryInterface) {
    await queryInterface.bulkDelete('orientadores', null, {});
  },
};
