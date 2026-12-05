/** Mensagens enviadas pela página de Contato (com consentimento LGPD - RNF16). */
export default {
  // Cria a tabela "contatos" com colunas, chaves e restrições.
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('contatos', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      nome: { type: Sequelize.STRING(120), allowNull: false },
      email: { type: Sequelize.STRING(160), allowNull: false },
      assunto: { type: Sequelize.STRING(160), allowNull: false },
      mensagem: { type: Sequelize.TEXT, allowNull: false },
      consentimento_lgpd: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      lida: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('contatos', ['lida']);
  },

  // Desfaz a migration removendo a tabela "contatos".
  async down(queryInterface) {
    await queryInterface.dropTable('contatos');
  },
};
