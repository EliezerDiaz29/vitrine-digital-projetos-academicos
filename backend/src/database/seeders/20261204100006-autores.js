import { AUTORES } from '../seed-data/dados.js';

/** Autores (estudantes). */
export default {
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'autores',
      AUTORES.map((a) => ({ ...a, created_at: agora, updated_at: agora })),
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('autores', null, {});
  },
};
