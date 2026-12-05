/** Cursos ofertados pelas instituições (RN01). */
export default {
  // Cria a tabela "cursos" com colunas, chaves e restrições.
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('cursos', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      instituicao_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'instituicoes', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      nome: { type: Sequelize.STRING(160), allowNull: false },
      nivel: {
        type: Sequelize.ENUM('tecnico', 'graduacao', 'pos_graduacao', 'livre'),
        allowNull: false,
        defaultValue: 'graduacao',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('cursos', ['instituicao_id', 'nome'], { unique: true });
  },

  // Desfaz a migration removendo a tabela "cursos".
  async down(queryInterface) {
    await queryInterface.dropTable('cursos');
  },
};
