import { Model, DataTypes } from 'sequelize';
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

export default class Usuario extends Model {
  static init(sequelize) {
    return super.init(
      {
        nome: { type: DataTypes.STRING(120), allowNull: false },
        email: {
          type: DataTypes.STRING(160),
          allowNull: false,
          unique: true,
          validate: { isEmail: true },
          set(value) {
            this.setDataValue('email', String(value).trim().toLowerCase());
          },
        },
        // Campo virtual: recebe a senha em texto puro e gera o hash no hook (RNF05).
        senha: { type: DataTypes.VIRTUAL },
        senha_hash: { type: DataTypes.STRING(255), allowNull: false },
        papel: { type: DataTypes.ENUM('admin', 'editor'), allowNull: false, defaultValue: 'editor' },
        ativo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
        ultimo_acesso: { type: DataTypes.DATE },
      },
      {
        sequelize,
        tableName: 'usuarios',
        modelName: 'Usuario',
        defaultScope: { attributes: { exclude: ['senha_hash'] } },
        scopes: { comSenha: { attributes: { include: ['senha_hash'] } } },
        hooks: {
          async beforeValidate(usuario) {
            if (usuario.senha) {
              usuario.senha_hash = await bcrypt.hash(usuario.senha, SALT_ROUNDS);
            }
          },
        },
      },
    );
  }

  static associate(models) {
    this.hasMany(models.Trabalho, { as: 'trabalhosCriados', foreignKey: 'criado_por' });
  }

  verificarSenha(senha) {
    return bcrypt.compare(senha, this.senha_hash);
  }

  toJSON() {
    const { senha_hash, senha, ...dados } = this.get();
    return dados;
  }
}
