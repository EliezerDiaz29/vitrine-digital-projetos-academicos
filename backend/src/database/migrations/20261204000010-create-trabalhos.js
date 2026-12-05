/** Trabalhos acadêmicos - entidade central do sistema (RN01-RN03, RN07, RN10). */
export default {
  // Cria a tabela "trabalhos" com colunas, chaves e restrições.
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('trabalhos', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      titulo: { type: Sequelize.STRING(255), allowNull: false },
      slug: { type: Sequelize.STRING(280), allowNull: false, unique: true },
      resumo: { type: Sequelize.TEXT, allowNull: false },
      unidade_curricular: { type: Sequelize.STRING(160), allowNull: true },
      ano: { type: Sequelize.SMALLINT.UNSIGNED, allowNull: false },
      situacao: {
        type: Sequelize.ENUM('rascunho', 'publicado', 'arquivado'),
        allowNull: false,
        defaultValue: 'rascunho',
      },
      destaque: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      video_url: { type: Sequelize.STRING(500), allowNull: true },
      visualizacoes: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      publicado_em: { type: Sequelize.DATE, allowNull: true },
      edicao_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'edicoes', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      area_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'areas', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      subarea_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'subareas', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      curso_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'cursos', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      instituicao_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'instituicoes', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      criado_por: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'usuarios', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      atualizado_por: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'usuarios', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('trabalhos', ['situacao', 'edicao_id', 'area_id']);
    await queryInterface.addIndex('trabalhos', ['destaque']);
    await queryInterface.addIndex('trabalhos', ['ano']);
    await queryInterface.addIndex('trabalhos', ['titulo']);
  },

  // Desfaz a migration removendo a tabela "trabalhos".
  async down(queryInterface) {
    await queryInterface.dropTable('trabalhos');
  },
};
