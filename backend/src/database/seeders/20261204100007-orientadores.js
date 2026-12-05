import { ORIENTADORES } from '../seed-data/dados.js';

/** Professores orientadores. */
export default {
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'orientadores',
      ORIENTADORES.map((o) => ({ ...o, created_at: agora, updated_at: agora })),
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('orientadores', null, {});
  },
};
