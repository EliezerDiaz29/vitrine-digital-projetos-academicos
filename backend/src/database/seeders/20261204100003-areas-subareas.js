import { AREAS, SUBAREAS } from '../seed-data/dados.js';

/** Áreas do conhecimento e suas subáreas. */
export default {
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'areas',
      AREAS.map(({ subareas, ...area }) => ({ ...area, created_at: agora, updated_at: agora })),
    );
    await queryInterface.bulkInsert(
      'subareas',
      SUBAREAS.map((s) => ({ ...s, created_at: agora, updated_at: agora })),
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('subareas', null, {});
    await queryInterface.bulkDelete('areas', null, {});
  },
};
