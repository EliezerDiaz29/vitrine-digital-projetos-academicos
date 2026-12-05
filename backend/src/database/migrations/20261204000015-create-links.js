/** Vídeos e links externos relacionados aos trabalhos (RF28, RF30, RF40). */
export default {
  // Cria a tabela "links" com colunas, chaves e restrições.
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('links', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      trabalho_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'trabalhos', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      tipo: {
        type: Sequelize.ENUM('video', 'repositorio', 'site', 'artigo', 'outro'),
        allowNull: false,
        defaultValue: 'outro',
      },
      titulo: { type: Sequelize.STRING(160), allowNull: false },
      url: { type: Sequelize.STRING(500), allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  // Desfaz a migration removendo a tabela "links".
  async down(queryInterface) {
    await queryInterface.dropTable('links');
  },
};
