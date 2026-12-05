import { defineConfig, devices } from '@playwright/test'

/**
 * Testes ponta a ponta: sobem o backend em modo de teste (banco vitrine_digital_test,
 * porta 3334) e o frontend apontando para ele (porta 5174).
 * O banco de testes é recriado com migrations e seeders antes da execução (global-setup).
 */
// Portas próprias dos testes.
const API_URL = 'http://localhost:3334/api/v1'
const APP_URL = 'http://localhost:5174'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  globalSetup: './e2e/global-setup.ts',
  // Configurações comuns do navegador.
  use: {
    baseURL: APP_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'pt-BR',
  },
  // Computador e celular.
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] }, testIgnore: /mobile\.spec/ },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /mobile\.spec/ },
  ],
  // Sobe a API e o frontend antes dos testes.
  webServer: [
    {
      command: 'npx cross-env NODE_ENV=test node src/server.js',
      cwd: '../backend',
      url: `${API_URL}/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      // --bypass-lock permite rodar os E2E com o servidor de desenvolvimento (5173) aberto.
      command: 'npx vite --port 5174 --strictPort --bypass-lock',
      url: APP_URL,
      env: { VITE_API_URL: API_URL },
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
})
