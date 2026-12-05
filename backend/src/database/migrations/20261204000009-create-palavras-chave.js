/** Palavras-chave usadas na pesquisa (RF15, RF26). */
export default {
  // Cria a tabela "palavras_chave" com colunas, chaves e restrições.
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('palavras_chave', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      termo: { type: Sequelize.STRING(80), allowNull: false, unique: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  // Desfaz a migration removendo a tabela "palavras_chave".
  async down(queryInterface) {
    await queryInterface.dropTable('palavras_chave');
  },
};
