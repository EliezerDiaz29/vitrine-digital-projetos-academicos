import { INSTITUICOES } from '../seed-data/dados.js';

/** Instituições de ensino. */
export default {
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'instituicoes',
      INSTITUICOES.map((i) => ({ ...i, created_at: agora, updated_at: agora })),
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('instituicoes', null, {});
  },
};
