/** Leitura e validação das variáveis de ambiente em um único objeto. */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// Caminho da raiz do backend, calculado a partir deste arquivo.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..', '..');

// Em ambiente de testes carrega o .env.test; caso contrário, o .env principal.
const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
dotenv.config({ path: path.join(ROOT_DIR, envFile), quiet: true });

// Interrompe a inicialização quando falta uma variável sem valor padrão.
const required = (name, fallback) => {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Variável de ambiente obrigatória ausente: ${name}`);
  }
  return value;
};

// Objeto usado pelo restante da aplicação no lugar de process.env.
const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  port: Number(process.env.PORT || 3333),
  appUrl: process.env.APP_URL || `http://localhost:${process.env.PORT || 3333}`,
  // Aceita várias origens separadas por vírgula.
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  // Banco de dados.
  db: {
    host: required('DB_HOST', '127.0.0.1'),
    port: Number(process.env.DB_PORT || 3306),
    database: required('DB_NAME'),
    username: required('DB_USER', 'root'),
    password: process.env.DB_PASS || '',
    logging: process.env.DB_LOGGING === 'true',
  },
  // Assinatura e validade dos tokens de acesso.
  jwt: {
    secret: required('JWT_SECRET'),
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  },
  // Sessão: minutos sem uso até o token deixar de valer.
  session: {
    idleMinutes: Number(process.env.SESSION_IDLE_MINUTES || 15),
  },
  // Envio de arquivos.
  upload: {
    dir: path.resolve(ROOT_DIR, process.env.UPLOAD_DIR || 'uploads'),
    maxSizeMb: Number(process.env.UPLOAD_MAX_SIZE_MB || 10),
  },
  // Ferramentas de cópia e restauração do banco.
  backup: {
    mysqldumpPath: process.env.MYSQLDUMP_PATH || 'mysqldump',
    mysqlPath: process.env.MYSQL_PATH || 'mysql',
    dir: path.resolve(ROOT_DIR, process.env.BACKUP_DIR || 'backups'),
  },
};

export default env;
