// Restauração de um backup gerado por "npm run db:backup" (RNF14).
//
// Uso: npm run db:restore -- backups/vitrine_digital-20261204-153000.sql
//      (sem argumento, restaura o backup mais recente)
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import env from '../src/config/env.js';

const { host, port, username, password, database } = env.db;

// Sem argumento, usa a cópia mais recente.
let arquivo = process.argv[2];
if (!arquivo) {
  const backups = fs.existsSync(env.backup.dir)
    ? fs.readdirSync(env.backup.dir).filter((f) => f.startsWith(`${database}-`) && f.endsWith('.sql')).sort()
    : [];
  if (!backups.length) {
    console.error('Nenhum backup encontrado. Informe o arquivo: npm run db:restore -- <arquivo.sql>');
    process.exit(1);
  }
  arquivo = path.join(env.backup.dir, backups.at(-1));
}

if (!fs.existsSync(arquivo)) {
  console.error(`Arquivo não encontrado: ${arquivo}`);
  process.exit(1);
}

// Executa o cliente mysql passando a senha por variável de ambiente.
const cliente = spawn(env.backup.mysqlPath, [`--host=${host}`, `--port=${port}`, `--user=${username}`, '--default-character-set=utf8mb4'], {
  env: { ...process.env, MYSQL_PWD: password },
  stdio: ['pipe', 'inherit', 'pipe'],
});

let erros = '';
cliente.stderr.on('data', (chunk) => {
  erros += chunk;
});
cliente.on('error', (error) => {
  console.error(`Não foi possível executar o cliente mysql (${env.backup.mysqlPath}): ${error.message}`);
  process.exitCode = 1;
});
cliente.on('close', (code) => {
  if (code === 0) console.log(`Banco "${database}" restaurado a partir de ${arquivo}`);
  else {
    console.error(`Restauração falhou (código ${code}): ${erros.trim()}`);
    process.exitCode = 1;
  }
});

// Envia o conteúdo do backup para a entrada do cliente.
fs.createReadStream(arquivo).pipe(cliente.stdin);
