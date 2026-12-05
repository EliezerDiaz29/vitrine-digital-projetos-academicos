/** Imagens e documentos (PDF) dos trabalhos (RF27, RF29, RF39, RN11). */
export default {
  // Cria a tabela "arquivos" com colunas, chaves e restrições.
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('arquivos', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      trabalho_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'trabalhos', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      tipo: { type: Sequelize.ENUM('imagem', 'documento'), allowNull: false },
      nome_original: { type: Sequelize.STRING(255), allowNull: false },
      caminho: { type: Sequelize.STRING(500), allowNull: false },
      miniatura: { type: Sequelize.STRING(500), allowNull: true },
      mime_type: { type: Sequelize.STRING(100), allowNull: false },
      tamanho: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      legenda: { type: Sequelize.STRING(255), allowNull: true },
      texto_alternativo: { type: Sequelize.STRING(255), allowNull: true },
      ordem: { type: Sequelize.SMALLINT.UNSIGNED, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('arquivos', ['trabalho_id', 'tipo']);
  },

  // Desfaz a migration removendo a tabela "arquivos".
  async down(queryInterface) {
    await queryInterface.dropTable('arquivos');
  },
};
