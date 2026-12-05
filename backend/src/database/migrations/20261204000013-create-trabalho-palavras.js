/** Relação N:N entre trabalhos e palavras-chave. */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('trabalho_palavras', {
      trabalho_id: { ...{
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'trabalhos', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      }, primaryKey: true },
      palavra_chave_id: { ...{
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'palavras_chave', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      }, primaryKey: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('trabalho_palavras');
  },
};
