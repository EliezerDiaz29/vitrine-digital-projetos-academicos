/** Edições da mostra de trabalhos (RF42-RF47). */
export default {
  // Cria a tabela "edicoes" com colunas, chaves e restrições.
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('edicoes', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      nome: { type: Sequelize.STRING(120), allowNull: false },
      slug: { type: Sequelize.STRING(140), allowNull: false, unique: true },
      ano: { type: Sequelize.SMALLINT.UNSIGNED, allowNull: false },
      tema: { type: Sequelize.STRING(200), allowNull: true },
      descricao: { type: Sequelize.TEXT, allowNull: true },
      data_inicio: { type: Sequelize.DATEONLY, allowNull: true },
      data_fim: { type: Sequelize.DATEONLY, allowNull: true },
      local: { type: Sequelize.STRING(160), allowNull: true },
      ativa: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('edicoes', ['ano']);
  },

  // Desfaz a migration removendo a tabela "edicoes".
  async down(queryInterface) {
    await queryInterface.dropTable('edicoes');
  },
};
