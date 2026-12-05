/** Autores (estudantes) dos trabalhos (RF38, RN05). */
export default {
  // Cria a tabela "autores" com colunas, chaves e restrições.
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('autores', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      nome: { type: Sequelize.STRING(160), allowNull: false },
      email: { type: Sequelize.STRING(160), allowNull: true },
      curso_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'cursos', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('autores', ['nome']);
  },

  // Desfaz a migration removendo a tabela "autores".
  async down(queryInterface) {
    await queryInterface.dropTable('autores');
  },
};
