/** Relação N:N entre trabalhos e autores (RN04: máx. 5 por trabalho; RN05). */
export default {
  // Cria a tabela "trabalho_autores" com colunas, chaves e restrições.
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('trabalho_autores', {
      trabalho_id: { ...{
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'trabalhos', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      }, primaryKey: true },
      autor_id: { ...{
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'autores', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      }, primaryKey: true },
      ordem: { type: Sequelize.TINYINT.UNSIGNED, allowNull: false, defaultValue: 1 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  // Desfaz a migration removendo a tabela "trabalho_autores".
  async down(queryInterface) {
    await queryInterface.dropTable('trabalho_autores');
  },
};
