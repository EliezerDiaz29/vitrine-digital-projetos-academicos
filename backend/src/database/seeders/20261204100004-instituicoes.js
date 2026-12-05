/** Instituições participantes usadas na demonstração. */
import { INSTITUICOES } from '../seed-data/dados.js';

/** Instituições de ensino. */
export default {
  // Insere os registros no banco.
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'instituicoes',
      INSTITUICOES.map((i) => ({ ...i, created_at: agora, updated_at: agora })),
    );
  },

  // Remove os registros inseridos por este seeder.
  async down(queryInterface) {
    await queryInterface.bulkDelete('instituicoes', null, {});
  },
};
