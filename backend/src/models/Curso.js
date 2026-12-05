/** Curso oferecido por uma instituição. */
import { Model, DataTypes } from 'sequelize';

export default class Curso extends Model {
  // Colunas da tabela "cursos".
  static init(sequelize) {
    return super.init(
      {
        instituicao_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        nome: { type: DataTypes.STRING(160), allowNull: false },
        nivel: {
          type: DataTypes.ENUM('tecnico', 'graduacao', 'pos_graduacao', 'livre'),
          allowNull: false,
          defaultValue: 'graduacao',
        },
      },
      { sequelize, tableName: 'cursos', modelName: 'Curso' },
    );
  }

  // Pertence a uma instituição; tem autores e trabalhos.
  static associate(models) {
    this.belongsTo(models.Instituicao, { as: 'instituicao', foreignKey: 'instituicao_id' });
    this.hasMany(models.Autor, { as: 'autores', foreignKey: 'curso_id' });
    this.hasMany(models.Trabalho, { as: 'trabalhos', foreignKey: 'curso_id' });
  }
}
