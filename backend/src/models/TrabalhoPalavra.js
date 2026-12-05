/** Ligação entre trabalho e palavra-chave. */
import { Model, DataTypes } from 'sequelize';

export default class TrabalhoPalavra extends Model {
  // Chave primária composta.
  static init(sequelize) {
    return super.init(
      {
        trabalho_id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true },
        palavra_chave_id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true },
      },
      { sequelize, tableName: 'trabalho_palavras', modelName: 'TrabalhoPalavra' },
    );
  }

  // Permite carregar a palavra a partir do vínculo.
  static associate(models) {
    this.belongsTo(models.PalavraChave, { as: 'palavra', foreignKey: 'palavra_chave_id' });
  }
}
