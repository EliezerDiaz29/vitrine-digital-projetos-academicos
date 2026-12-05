import { execSync } from 'node:child_process';

/**
 * Executado uma única vez antes de todos os testes:
 * recria o banco definido em .env.test e aplica migrations e seeders.
 * Defina SKIP_DB_SETUP=true para reaproveitar um banco já preparado.
 */
export default function setup() {
  if (process.env.SKIP_DB_SETUP === 'true') return;
  const opcoes = { stdio: 'pipe', env: { ...process.env, NODE_ENV: 'test' } };
  try {
    execSync('npm run db:reset', opcoes);
  } catch (error) {
    console.error(error.stdout?.toString(), error.stderr?.toString());
    throw new Error('Falha ao preparar o banco de testes. Verifique o .env.test e se o MariaDB está em execução.');
  }
}
