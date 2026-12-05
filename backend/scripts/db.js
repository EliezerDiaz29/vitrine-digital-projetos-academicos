// Cria ou remove o banco de dados configurado no .env (ou .env.test).
// O dialeto "mariadb" do sequelize-cli não suporta db:create/db:drop,
// por isso este utilitário usa o driver diretamente.
//
// Uso: node scripts/db.js create | drop
import mariadb from 'mariadb';
import env from '../src/config/env.js';

// Ação pedida na linha de comando.
const action = process.argv[2];

if (!['create', 'drop'].includes(action)) {
  console.error('Uso: node scripts/db.js <create|drop>');
  process.exit(1);
}

const { host, port, username, password, database } = env.db;

// O nome do banco entra no SQL, por isso só aceita caracteres seguros.
if (!/^[\w-]+$/.test(database)) {
  console.error(`Nome de banco inválido: ${database}`);
  process.exit(1);
}

// Conecta sem escolher banco, pois ele pode ainda não existir.
let conn;
try {
  conn = await mariadb.createConnection({ host, port, user: username, password, allowPublicKeyRetrieval: true });
  if (action === 'create') {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
    console.log(` Banco "${database}" pronto.`);
  } else {
    await conn.query(`DROP DATABASE IF EXISTS \`${database}\``);
    console.log(` Banco "${database}" removido.`);
  }
} catch (error) {
  console.error(` Não foi possível executar "${action}" no banco "${database}": ${error.message}`);
  process.exitCode = 1;
} finally {
  await conn?.end();
}
