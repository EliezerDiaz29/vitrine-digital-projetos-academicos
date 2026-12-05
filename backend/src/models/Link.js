/** Endereços externos de um trabalho (vídeo, repositório, artigo). */
import { Model, DataTypes } from 'sequelize';

// Tipos aceitos, usados também na validação.
export const TIPOS_LINK = ['video', 'repositorio', 'site', 'artigo', 'outro'];

export default class Link extends Model {
  // Colunas da tabela "links".
  static init(sequelize) {
    return super.init(
      {
        trabalho_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        tipo: { type: DataTypes.ENUM(...TIPOS_LINK), allowNull: false, defaultValue: 'outro' },
        titulo: { type: DataTypes.STRING(160), allowNull: false },
        url: { type: DataTypes.STRING(500), allowNull: false, validate: { isUrl: true } },
      },
      { sequelize, tableName: 'links', modelName: 'Link' },
    );
  }

  // Cada link pertence a um trabalho.
  static associate(models) {
    this.belongsTo(models.Trabalho, { as: 'trabalho', foreignKey: 'trabalho_id' });
  }
}
