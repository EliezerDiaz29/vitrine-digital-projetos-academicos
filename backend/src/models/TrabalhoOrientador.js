import { Model, DataTypes } from 'sequelize';

export default class TrabalhoOrientador extends Model {
  static init(sequelize) {
    return super.init(
      {
        trabalho_id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true },
        orientador_id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true },
        tipo: { type: DataTypes.ENUM('responsavel', 'colaborador'), allowNull: false, defaultValue: 'colaborador' },
      },
      { sequelize, tableName: 'trabalho_orientadores', modelName: 'TrabalhoOrientador' },
    );
  }
}
