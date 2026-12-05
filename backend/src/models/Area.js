import { Model, DataTypes } from 'sequelize';

export default class Area extends Model {
  static init(sequelize) {
    return super.init(
      {
        nome: { type: DataTypes.STRING(120), allowNull: false, unique: true },
        slug: { type: DataTypes.STRING(140), allowNull: false, unique: true },
        descricao: { type: DataTypes.TEXT },
        cor: { type: DataTypes.STRING(9), allowNull: false, defaultValue: '#004A8D' },
        icone: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'BookOpen' },
      },
      { sequelize, tableName: 'areas', modelName: 'Area' },
    );
  }

  static associate(models) {
    this.hasMany(models.Subarea, { as: 'subareas', foreignKey: 'area_id' });
    this.hasMany(models.Trabalho, { as: 'trabalhos', foreignKey: 'area_id' });
  }
}
