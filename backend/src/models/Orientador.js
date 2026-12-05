/** Professor orientador. */
import { Model, DataTypes } from 'sequelize';

export default class Orientador extends Model {
  // Colunas da tabela "orientadores".
  static init(sequelize) {
    return super.init(
      {
        nome: { type: DataTypes.STRING(160), allowNull: false },
        email: { type: DataTypes.STRING(160), validate: { isEmail: true } },
        titulacao: { type: DataTypes.ENUM('especialista', 'mestre', 'doutor', 'pos_doutor', 'outro') },
        instituicao_id: { type: DataTypes.INTEGER.UNSIGNED },
      },
      { sequelize, tableName: 'orientadores', modelName: 'Orientador' },
    );
  }

  // Pertence a uma instituição e orienta vários trabalhos.
  static associate(models) {
    this.belongsTo(models.Instituicao, { as: 'instituicao', foreignKey: 'instituicao_id' });
    this.belongsToMany(models.Trabalho, {
      through: models.TrabalhoOrientador,
      as: 'trabalhos',
      foreignKey: 'orientador_id',
      otherKey: 'trabalho_id',
    });
  }
}
