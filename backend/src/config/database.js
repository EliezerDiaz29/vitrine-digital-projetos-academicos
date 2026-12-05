/** Configuração de conexão com o MariaDB. */
// Configuração usada tanto pela aplicação quanto pelo sequelize-cli
// (migrations e seeders). Os valores vêm do .env / .env.test.
import env from './env.js';

// Opções comuns a todos os ambientes (nomes em snake_case, fuso de Brasília e utf8mb4).
const base = {
  username: env.db.username,
  password: env.db.password,
  database: env.db.database,
  host: env.db.host,
  port: env.db.port,
  dialect: 'mariadb',
  logging: env.db.logging ? console.log : false,
  timezone: '-03:00',
  dialectOptions: {
    timezone: '-03:00',
    allowPublicKeyRetrieval: true,
  },
  define: {
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
  },
  migrationStorageTableName: 'sequelize_meta',
  seederStorage: 'sequelize',
  seederStorageTableName: 'sequelize_data',
};

// Em produção o registro de SQL fica sempre desligado.
export default {
  development: base,
  test: base,
  production: { ...base, logging: false },
};
