import { Model, DataTypes } from 'sequelize';

export default class TrabalhoAutor extends Model {
  static init(sequelize) {
    return super.init(
      {
        trabalho_id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true },
        autor_id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true },
        ordem: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, defaultValue: 1 },
      },
      { sequelize, tableName: 'trabalho_autores', modelName: 'TrabalhoAutor' },
    );
  }

  static associate(models) {
    this.belongsTo(models.Autor, { as: 'autor', foreignKey: 'autor_id' });
  }
}
