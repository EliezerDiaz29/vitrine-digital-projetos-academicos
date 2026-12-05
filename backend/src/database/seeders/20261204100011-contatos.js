import { CONTATOS } from '../seed-data/dados.js';

/** Mensagens de contato de exemplo. */
export default {
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'contatos',
      CONTATOS.map((c) => ({ ...c, created_at: agora, updated_at: agora })),
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('contatos', null, {});
  },
};
