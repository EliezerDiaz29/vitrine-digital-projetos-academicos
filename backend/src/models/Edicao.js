/** Edição da mostra de projetos. */
import { Model, DataTypes } from 'sequelize';

export default class Edicao extends Model {
  // Colunas da tabela "edicoes"; "ativa" indica a edição atual.
  static init(sequelize) {
    return super.init(
      {
        nome: { type: DataTypes.STRING(120), allowNull: false },
        slug: { type: DataTypes.STRING(140), allowNull: false, unique: true },
        ano: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: false },
        tema: { type: DataTypes.STRING(200) },
        descricao: { type: DataTypes.TEXT },
        data_inicio: { type: DataTypes.DATEONLY },
        data_fim: { type: DataTypes.DATEONLY },
        local: { type: DataTypes.STRING(160) },
        ativa: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      },
      { sequelize, tableName: 'edicoes', modelName: 'Edicao' },
    );
  }

  // Uma edição reúne vários trabalhos.
  static associate(models) {
    this.hasMany(models.Trabalho, { as: 'trabalhos', foreignKey: 'edicao_id' });
  }
}
