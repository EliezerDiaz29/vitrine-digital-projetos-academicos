import { Model, DataTypes } from 'sequelize';

export default class Subarea extends Model {
  static init(sequelize) {
    return super.init(
      {
        area_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        nome: { type: DataTypes.STRING(120), allowNull: false },
        slug: { type: DataTypes.STRING(140), allowNull: false },
      },
      { sequelize, tableName: 'subareas', modelName: 'Subarea' },
    );
  }

  static associate(models) {
    this.belongsTo(models.Area, { as: 'area', foreignKey: 'area_id' });
    this.hasMany(models.Trabalho, { as: 'trabalhos', foreignKey: 'subarea_id' });
  }
}
