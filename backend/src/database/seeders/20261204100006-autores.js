/** Autores fictícios para a demonstração. */
import { AUTORES } from '../seed-data/dados.js';

/** Autores (estudantes). */
export default {
  // Insere os registros no banco.
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'autores',
      AUTORES.map((a) => ({ ...a, created_at: agora, updated_at: agora })),
    );
  },

  // Remove os registros inseridos por este seeder.
  async down(queryInterface) {
    await queryInterface.bulkDelete('autores', null, {});
  },
};
