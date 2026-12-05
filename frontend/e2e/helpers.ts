/** Apoio aos testes ponta a ponta. */
import { expect, type Page } from '@playwright/test'

// Contas criadas pelos seeders.
export const ADMIN = { email: 'admin@senac.br', senha: 'Admin@123' }
export const EDITOR = { email: 'editor@senac.br', senha: 'Editor@123' }

/** Faz login pela tela da área restrita. */
export async function entrar(page: Page, credenciais = ADMIN) {
  await page.goto('/admin/login')
  await page.getByLabel('E-mail').fill(credenciais.email)
  await page.getByLabel('Senha', { exact: true }).fill(credenciais.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).toHaveURL(/\/admin$/)
}
