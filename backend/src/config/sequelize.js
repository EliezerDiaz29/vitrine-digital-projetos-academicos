/** Conexão Sequelize da aplicação. */
import { Sequelize } from 'sequelize';
import env from './env.js';
import dbConfig from './database.js';

// Escolhe o bloco do ambiente atual.
const config = dbConfig[env.nodeEnv] || dbConfig.development;

// Instância única do Sequelize compartilhada por todos os models.
const sequelize = new Sequelize(config.database, config.username, config.password, config);

export default sequelize;
