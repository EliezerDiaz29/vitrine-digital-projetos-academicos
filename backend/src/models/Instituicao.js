/** Instituição de ensino participante. */
import { Model, DataTypes } from 'sequelize';

export default class Instituicao extends Model {
  // Colunas da tabela "instituicoes".
  static init(sequelize) {
    return super.init(
      {
        nome: { type: DataTypes.STRING(180), allowNull: false, unique: true },
        sigla: { type: DataTypes.STRING(30) },
        cidade: { type: DataTypes.STRING(120) },
        estado: { type: DataTypes.CHAR(2) },
        site: { type: DataTypes.STRING(255) },
      },
      { sequelize, tableName: 'instituicoes', modelName: 'Instituicao' },
    );
  }

  // Relaciona cursos, orientadores e trabalhos.
  static associate(models) {
    this.hasMany(models.Curso, { as: 'cursos', foreignKey: 'instituicao_id' });
    this.hasMany(models.Orientador, { as: 'orientadores', foreignKey: 'instituicao_id' });
    this.hasMany(models.Trabalho, { as: 'trabalhos', foreignKey: 'instituicao_id' });
  }
}
