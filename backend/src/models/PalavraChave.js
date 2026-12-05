/** Palavra-chave usada para classificar e pesquisar trabalhos. */
import { Model, DataTypes } from 'sequelize';

export default class PalavraChave extends Model {
  // O termo é sempre gravado em minúsculas e sem espaços nas pontas.
  static init(sequelize) {
    return super.init(
      {
        termo: {
          type: DataTypes.STRING(80),
          allowNull: false,
          unique: true,
          set(value) {
            this.setDataValue('termo', String(value).trim().toLowerCase());
          },
        },
      },
      { sequelize, tableName: 'palavras_chave', modelName: 'PalavraChave' },
    );
  }

  // Relação de muitos para muitos com os trabalhos.
  static associate(models) {
    this.belongsToMany(models.Trabalho, {
      through: models.TrabalhoPalavra,
      as: 'trabalhos',
      foreignKey: 'palavra_chave_id',
      otherKey: 'trabalho_id',
    });
  }
}
