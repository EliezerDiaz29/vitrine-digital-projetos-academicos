/** Ligação entre trabalho e orientador, com o tipo de participação. */
import { Model, DataTypes } from 'sequelize';

export default class TrabalhoOrientador extends Model {
  // Responsável ou colaborador.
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
