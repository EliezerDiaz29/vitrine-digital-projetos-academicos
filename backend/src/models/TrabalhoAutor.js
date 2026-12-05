/** Ligação entre trabalho e autor, guardando a ordem de autoria. */
import { Model, DataTypes } from 'sequelize';

export default class TrabalhoAutor extends Model {
  // Chave primária composta.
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

  // Permite carregar o autor a partir do vínculo.
  static associate(models) {
    this.belongsTo(models.Autor, { as: 'autor', foreignKey: 'autor_id' });
  }
}
