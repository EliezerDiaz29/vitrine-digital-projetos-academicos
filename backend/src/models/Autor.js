import { Model, DataTypes } from 'sequelize';

export default class Autor extends Model {
  static init(sequelize) {
    return super.init(
      {
        nome: { type: DataTypes.STRING(160), allowNull: false },
        email: { type: DataTypes.STRING(160), validate: { isEmail: true } },
        curso_id: { type: DataTypes.INTEGER.UNSIGNED },
      },
      { sequelize, tableName: 'autores', modelName: 'Autor' },
    );
  }

  static associate(models) {
    this.belongsTo(models.Curso, { as: 'curso', foreignKey: 'curso_id' });
    this.belongsToMany(models.Trabalho, {
      through: models.TrabalhoAutor,
      as: 'trabalhos',
      foreignKey: 'autor_id',
      otherKey: 'trabalho_id',
    });
  }
}
