/** Relação N:N entre trabalhos e orientadores (RN06; RN14: 1 responsável + até 3 colaboradores). */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('trabalho_orientadores', {
      trabalho_id: { ...{
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'trabalhos', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      }, primaryKey: true },
      orientador_id: { ...{
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'orientadores', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      }, primaryKey: true },
      tipo: {
        type: Sequelize.ENUM('responsavel', 'colaborador'),
        allowNull: false,
        defaultValue: 'colaborador',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('trabalho_orientadores');
  },
};
