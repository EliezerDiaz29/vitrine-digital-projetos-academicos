/** Professores orientadores (RF22, RF38, RN06, RN14). */
export default {
  // Cria a tabela "orientadores" com colunas, chaves e restrições.
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('orientadores', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      nome: { type: Sequelize.STRING(160), allowNull: false },
      email: { type: Sequelize.STRING(160), allowNull: true },
      titulacao: {
        type: Sequelize.ENUM('especialista', 'mestre', 'doutor', 'pos_doutor', 'outro'),
        allowNull: true,
      },
      instituicao_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'instituicoes', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('orientadores', ['nome']);
  },

  // Desfaz a migration removendo a tabela "orientadores".
  async down(queryInterface) {
    await queryInterface.dropTable('orientadores');
  },
};
