/** Áreas do conhecimento (RF04, RF09-RF11). */
export default {
  // Cria a tabela "areas" com colunas, chaves e restrições.
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('areas', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      nome: { type: Sequelize.STRING(120), allowNull: false, unique: true },
      slug: { type: Sequelize.STRING(140), allowNull: false, unique: true },
      descricao: { type: Sequelize.TEXT, allowNull: true },
      cor: { type: Sequelize.STRING(9), allowNull: false, defaultValue: '#004A8D' },
      icone: { type: Sequelize.STRING(60), allowNull: false, defaultValue: 'BookOpen' },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  // Desfaz a migration removendo a tabela "areas".
  async down(queryInterface) {
    await queryInterface.dropTable('areas');
  },
};
