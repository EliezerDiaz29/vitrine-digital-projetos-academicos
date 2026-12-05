/** Cursos usados na demonstração. */
import { CURSOS } from '../seed-data/dados.js';

/** Cursos vinculados às instituições (RN01). */
export default {
  // Insere os registros no banco.
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'cursos',
      CURSOS.map((c) => ({ ...c, created_at: agora, updated_at: agora })),
    );
  },

  // Remove os registros inseridos por este seeder.
  async down(queryInterface) {
    await queryInterface.bulkDelete('cursos', null, {});
  },
};
