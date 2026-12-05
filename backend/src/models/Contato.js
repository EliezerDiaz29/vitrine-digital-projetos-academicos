/** Mensagem recebida pelo formulário de contato. */
import { Model, DataTypes } from 'sequelize';

export default class Contato extends Model {
  // Guarda o consentimento da LGPD e se a mensagem já foi lida.
  static init(sequelize) {
    return super.init(
      {
        nome: { type: DataTypes.STRING(120), allowNull: false },
        email: { type: DataTypes.STRING(160), allowNull: false, validate: { isEmail: true } },
        assunto: { type: DataTypes.STRING(160), allowNull: false },
        mensagem: { type: DataTypes.TEXT, allowNull: false },
        consentimento_lgpd: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        lida: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      },
      { sequelize, tableName: 'contatos', modelName: 'Contato' },
    );
  }
}
