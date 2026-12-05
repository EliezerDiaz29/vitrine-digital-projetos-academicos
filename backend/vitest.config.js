import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // Recria o banco de testes (migrations + seeders) uma vez antes da suíte.
    globalSetup: ['./tests/globalSetup.js'],
    setupFiles: ['./tests/setup.js'],
    // Os testes compartilham o mesmo banco: executa os arquivos em sequência.
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 120000,
    include: ['tests/**/*.spec.js'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.js'],
      exclude: ['src/server.js', 'src/database/**'],
      reporter: ['text', 'html'],
    },
  },
});
