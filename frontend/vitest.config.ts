/** Configuração dos testes do frontend, herdando a do Vite. */
import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.spec.{ts,tsx}'],
      css: false,
      restoreMocks: true,
      // Alguns testes simulam a digitação de textos longos.
      testTimeout: 15000,
      // Relatório de cobertura.
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/test/**', 'src/**/*.spec.{ts,tsx}', 'src/main.tsx', 'src/components/three/**', 'src/vite-env.d.ts'],
        reporter: ['text', 'html'],
      },
    },
  }),
)
