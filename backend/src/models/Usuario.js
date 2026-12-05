/** Usuário da área restrita (administrador ou editor). */
import { Model, DataTypes } from 'sequelize';
import bcrypt from 'bcryptjs';

// Custo do bcrypt.
const SALT_ROUNDS = 10;

/** Gera o hash quando uma nova senha foi informada (evita refazer o hash da mesma senha). */
async function aplicarHash(usuario) {
  if (usuario.senha && usuario.senhaComHash !== usuario.senha) {
    usuario.senha_hash = await bcrypt.hash(usuario.senha, SALT_ROUNDS);
    usuario.senhaComHash = usuario.senha;
  }
}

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
          // Na criação o hash precisa existir antes da validação (senha_hash é obrigatório).
          async beforeValidate(usuario) {
            if (usuario.isNewRecord) await aplicarHash(usuario);
          },
          // Nas atualizações o hash é gerado no beforeSave: o Sequelize só inclui no UPDATE
          // os campos alterados neste hook (alterações feitas no beforeValidate seriam ignoradas).
          beforeSave: aplicarHash,
        },
      },
    );
  }

  // Trabalhos cadastrados pelo usuário.
  static associate(models) {
    this.hasMany(models.Trabalho, { as: 'trabalhosCriados', foreignKey: 'criado_por' });
  }

  // Compara a senha informada com o hash salvo.
  verificarSenha(senha) {
    return bcrypt.compare(senha, this.senha_hash);
  }

  // Nunca envia a senha nem o hash nas respostas.
  toJSON() {
    const { senha_hash, senha, ...dados } = this.get();
    return dados;
  }
}
