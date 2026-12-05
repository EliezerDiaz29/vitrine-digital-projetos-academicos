/** Trabalho acadêmico, a entidade central da vitrine. */
import { Model, DataTypes } from 'sequelize';

// Ciclo de vida do trabalho.
export const SITUACOES = ['rascunho', 'publicado', 'arquivado'];

export default class Trabalho extends Model {
  // Colunas da tabela "trabalhos".
  static init(sequelize) {
    return super.init(
      {
        titulo: { type: DataTypes.STRING(255), allowNull: false },
        slug: { type: DataTypes.STRING(280), allowNull: false, unique: true },
        resumo: { type: DataTypes.TEXT, allowNull: false },
        unidade_curricular: { type: DataTypes.STRING(160) },
        ano: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: false },
        situacao: { type: DataTypes.ENUM(...SITUACOES), allowNull: false, defaultValue: 'rascunho' },
        destaque: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        video_url: { type: DataTypes.STRING(500) },
        visualizacoes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
        publicado_em: { type: DataTypes.DATE },
        edicao_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        area_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        subarea_id: { type: DataTypes.INTEGER.UNSIGNED },
        curso_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        instituicao_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        criado_por: { type: DataTypes.INTEGER.UNSIGNED },
        atualizado_por: { type: DataTypes.INTEGER.UNSIGNED },
      },
      {
        sequelize,
        tableName: 'trabalhos',
        modelName: 'Trabalho',
        scopes: {
          // RN07 / RN08 / RN12: somente trabalhos publicados são públicos.
          publicados: { where: { situacao: 'publicado' } },
        },
        // Registra a data na primeira vez em que o trabalho é publicado.
        hooks: {
          beforeSave(trabalho) {
            if (trabalho.changed('situacao') && trabalho.situacao === 'publicado' && !trabalho.publicado_em) {
              trabalho.publicado_em = new Date();
            }
          },
        },
      },
    );
  }

  // Relacionamentos com cadastros, pessoas, palavras-chave, arquivos e links.
  static associate(models) {
    this.belongsTo(models.Edicao, { as: 'edicao', foreignKey: 'edicao_id' });
    this.belongsTo(models.Area, { as: 'area', foreignKey: 'area_id' });
    this.belongsTo(models.Subarea, { as: 'subarea', foreignKey: 'subarea_id' });
    this.belongsTo(models.Curso, { as: 'curso', foreignKey: 'curso_id' });
    this.belongsTo(models.Instituicao, { as: 'instituicao', foreignKey: 'instituicao_id' });
    this.belongsTo(models.Usuario, { as: 'criador', foreignKey: 'criado_por' });
    this.belongsTo(models.Usuario, { as: 'editor', foreignKey: 'atualizado_por' });

    this.belongsToMany(models.Autor, {
      through: models.TrabalhoAutor,
      as: 'autores',
      foreignKey: 'trabalho_id',
      otherKey: 'autor_id',
    });
    this.belongsToMany(models.Orientador, {
      through: models.TrabalhoOrientador,
      as: 'orientadores',
      foreignKey: 'trabalho_id',
      otherKey: 'orientador_id',
    });
    this.belongsToMany(models.PalavraChave, {
      through: models.TrabalhoPalavra,
      as: 'palavrasChave',
      foreignKey: 'trabalho_id',
      otherKey: 'palavra_chave_id',
    });

    this.hasMany(models.Arquivo, { as: 'arquivos', foreignKey: 'trabalho_id' });
    this.hasMany(models.Link, { as: 'links', foreignKey: 'trabalho_id' });
    // Associações auxiliares usadas apenas para filtrar (sem afetar o include principal).
    this.hasMany(models.TrabalhoAutor, { as: 'filtroAutores', foreignKey: 'trabalho_id' });
    this.hasMany(models.TrabalhoPalavra, { as: 'filtroPalavras', foreignKey: 'trabalho_id' });
  }
}
