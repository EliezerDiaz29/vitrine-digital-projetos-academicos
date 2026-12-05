/** Teste ponta a ponta do tema. */
import { expect, test } from '@playwright/test'

// Alterna, recarrega e confere a persistência.
test('alterna o modo escuro e mantém a escolha após recarregar', async ({ page }) => {
  await page.goto('/')
  const html = page.locator('html')
  await expect(html).not.toHaveClass(/dark/)
  await page.getByRole('button', { name: 'Ativar modo escuro' }).click()
  await expect(html).toHaveClass(/dark/)
  await page.reload()
  await expect(html).toHaveClass(/dark/)
  await page.getByRole('button', { name: 'Ativar modo claro' }).click()
  await expect(html).not.toHaveClass(/dark/)
})
