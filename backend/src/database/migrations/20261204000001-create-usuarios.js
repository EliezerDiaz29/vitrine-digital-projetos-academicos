/** Usuários da área administrativa (administradores e editores). */
export default {
  // Cria a tabela "usuarios" com colunas, chaves e restrições.
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('usuarios', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      nome: { type: Sequelize.STRING(120), allowNull: false },
      email: { type: Sequelize.STRING(160), allowNull: false, unique: true },
      senha_hash: { type: Sequelize.STRING(255), allowNull: false },
      papel: {
        type: Sequelize.ENUM('admin', 'editor'),
        allowNull: false,
        defaultValue: 'editor',
      },
      ativo: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ultimo_acesso: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  // Desfaz a migration removendo a tabela "usuarios".
  async down(queryInterface) {
    await queryInterface.dropTable('usuarios');
  },
};
