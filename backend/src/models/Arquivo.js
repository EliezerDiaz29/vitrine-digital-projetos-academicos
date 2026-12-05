/** Imagens e documentos anexados a um trabalho. */
import { Model, DataTypes } from 'sequelize';
import env from '../config/env.js';

// Converte o caminho salvo (inclusive com barras do Windows) em endereço público.
const toUrl = (relativePath) =>
  relativePath ? `${env.appUrl}/uploads/${relativePath.replace(/\\/g, '/')}` : null;

export default class Arquivo extends Model {
  // Colunas da tabela "arquivos".
  static init(sequelize) {
    return super.init(
      {
        trabalho_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        tipo: { type: DataTypes.ENUM('imagem', 'documento'), allowNull: false },
        nome_original: { type: DataTypes.STRING(255), allowNull: false },
        caminho: { type: DataTypes.STRING(500), allowNull: false },
        miniatura: { type: DataTypes.STRING(500) },
        mime_type: { type: DataTypes.STRING(100), allowNull: false },
        tamanho: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
        legenda: { type: DataTypes.STRING(255) },
        texto_alternativo: { type: DataTypes.STRING(255) },
        ordem: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: false, defaultValue: 0 },
        // URLs públicas calculadas a partir do caminho relativo salvo no banco.
        url: {
          type: DataTypes.VIRTUAL,
          get() {
            return toUrl(this.getDataValue('caminho'));
          },
        },
        miniatura_url: {
          type: DataTypes.VIRTUAL,
          get() {
            return toUrl(this.getDataValue('miniatura') || this.getDataValue('caminho'));
          },
        },
      },
      { sequelize, tableName: 'arquivos', modelName: 'Arquivo' },
    );
  }

  // Cada arquivo pertence a um trabalho.
  static associate(models) {
    this.belongsTo(models.Trabalho, { as: 'trabalho', foreignKey: 'trabalho_id' });
  }
}
