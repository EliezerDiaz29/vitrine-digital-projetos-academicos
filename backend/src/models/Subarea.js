/** Subdivisão de uma área do conhecimento. */
import { Model, DataTypes } from 'sequelize';

export default class Subarea extends Model {
  // Colunas da tabela "subareas".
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

  // Pertence a uma área.
  static associate(models) {
    this.belongsTo(models.Area, { as: 'area', foreignKey: 'area_id' });
    this.hasMany(models.Trabalho, { as: 'trabalhos', foreignKey: 'subarea_id' });
  }
}
