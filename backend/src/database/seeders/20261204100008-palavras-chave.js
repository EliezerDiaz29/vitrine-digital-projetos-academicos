import { PALAVRAS_CHAVE } from '../seed-data/dados.js';

/** Palavras-chave usadas nos trabalhos. */
export default {
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'palavras_chave',
      PALAVRAS_CHAVE.map((p) => ({ ...p, created_at: agora, updated_at: agora })),
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('palavras_chave', null, {});
  },
};
