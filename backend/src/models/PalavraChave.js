import { Model, DataTypes } from 'sequelize';

export default class PalavraChave extends Model {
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

  static associate(models) {
    this.belongsToMany(models.Trabalho, {
      through: models.TrabalhoPalavra,
      as: 'trabalhos',
      foreignKey: 'palavra_chave_id',
      otherKey: 'trabalho_id',
    });
  }
}
