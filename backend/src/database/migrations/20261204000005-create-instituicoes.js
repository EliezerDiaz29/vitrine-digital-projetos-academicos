/** Instituições de ensino (RF23, RF37). */
export default {
  // Cria a tabela "instituicoes" com colunas, chaves e restrições.
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('instituicoes', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      nome: { type: Sequelize.STRING(180), allowNull: false, unique: true },
      sigla: { type: Sequelize.STRING(30), allowNull: true },
      cidade: { type: Sequelize.STRING(120), allowNull: true },
      estado: { type: Sequelize.CHAR(2), allowNull: true },
      site: { type: Sequelize.STRING(255), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  // Desfaz a migration removendo a tabela "instituicoes".
  async down(queryInterface) {
    await queryInterface.dropTable('instituicoes');
  },
};
