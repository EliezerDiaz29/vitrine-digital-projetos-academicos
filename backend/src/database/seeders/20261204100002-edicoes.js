import { EDICOES } from '../seed-data/dados.js';

/** Edições da mostra (2024, 2025 e 2026 — ativa). */
export default {
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'edicoes',
      EDICOES.map((e) => ({ ...e, created_at: agora, updated_at: agora })),
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('edicoes', null, {});
  },
};
