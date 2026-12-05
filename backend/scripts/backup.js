// Backup do banco de dados (RNF14).
// Gera um arquivo .sql em BACKUP_DIR usando o mysqldump e mantém os N mais recentes.
//
// Uso: npm run db:backup
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import env from '../src/config/env.js';

// Quantidade de cópias preservadas.
const MANTER = Number(process.env.BACKUP_KEEP || 10);
const { host, port, username, password, database } = env.db;

// Nome do arquivo com data e hora.
const carimbo = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
fs.mkdirSync(env.backup.dir, { recursive: true });
const destino = path.join(env.backup.dir, `${database}-${carimbo}.sql`);

// Opções do mysqldump: cópia consistente, com rotinas e gatilhos.
const args = [
  `--host=${host}`,
  `--port=${port}`,
  `--user=${username}`,
  '--single-transaction',
  '--routines',
  '--triggers',
  '--default-character-set=utf8mb4',
  '--databases',
  database,
];

// A senha vai por variável de ambiente para não aparecer na lista de processos.
const dump = spawn(env.backup.mysqldumpPath, args, { env: { ...process.env, MYSQL_PWD: password } });
// A saída do comando é gravada direto no arquivo.
const saida = fs.createWriteStream(destino);
dump.stdout.pipe(saida);

let erros = '';
dump.stderr.on('data', (chunk) => {
  erros += chunk;
});

// O executável não foi encontrado.
dump.on('error', (error) => {
  console.error(` Não foi possível executar o mysqldump (${env.backup.mysqldumpPath}): ${error.message}`);
  console.error('  Configure MYSQLDUMP_PATH no .env (no XAMPP: C:/xampp/mysql/bin/mysqldump.exe).');
  fs.rmSync(destino, { force: true });
  process.exitCode = 1;
});

// Fim do processo: apaga arquivos incompletos ou aplica a rotação.
dump.on('close', (code) => {
  if (code !== 0) {
    console.error(` Backup falhou (código ${code}): ${erros.trim()}`);
    fs.rmSync(destino, { force: true });
    process.exitCode = 1;
    return;
  }
  const tamanhoKb = (fs.statSync(destino).size / 1024).toFixed(1);
  console.log(` Backup criado: ${path.relative(process.cwd(), destino)} (${tamanhoKb} KB)`);

  // Rotação: remove os backups mais antigos.
  const antigos = fs
    .readdirSync(env.backup.dir)
    .filter((f) => f.startsWith(`${database}-`) && f.endsWith('.sql'))
    .sort()
    .reverse()
    .slice(MANTER);
  antigos.forEach((f) => fs.rmSync(path.join(env.backup.dir, f)));
  if (antigos.length) console.log(`  ${antigos.length} backup(s) antigo(s) removido(s) (mantendo ${MANTER}).`);
});
