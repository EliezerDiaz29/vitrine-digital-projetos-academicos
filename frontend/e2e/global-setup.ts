import { execSync } from 'node:child_process'
import path from 'node:path'

/** Recria o banco de testes do backend (migrations + seeders) antes dos testes E2E. */
// Pode ser pulado com SKIP_DB_SETUP=true.
export default function globalSetup() {
  if (process.env.SKIP_DB_SETUP === 'true') return
  execSync('npm run db:test:setup', {
    cwd: path.resolve(import.meta.dirname, '../../backend'),
    stdio: 'inherit',
  })
}
