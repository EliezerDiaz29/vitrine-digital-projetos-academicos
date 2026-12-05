/** Palavras-chave extraídas dos trabalhos de demonstração. */
import { PALAVRAS_CHAVE } from '../seed-data/dados.js';

/** Palavras-chave usadas nos trabalhos. */
export default {
  // Insere os registros no banco.
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'palavras_chave',
      PALAVRAS_CHAVE.map((p) => ({ ...p, created_at: agora, updated_at: agora })),
    );
  },

  // Remove os registros inseridos por este seeder.
  async down(queryInterface) {
    await queryInterface.bulkDelete('palavras_chave', null, {});
  },
};
