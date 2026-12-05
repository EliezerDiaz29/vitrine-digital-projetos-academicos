/** Testes ponta a ponta em tela de celular. */
import { expect, test } from '@playwright/test'
import { entrar } from './helpers'

// Adaptação do layout e navegação inferior.
test.describe('Smartphone (CA12 / RNF01)', () => {
  test('a interface se adapta e o menu mobile funciona', async ({ page }) => {
    await page.goto('/')
    // Sem rolagem horizontal
    const larguraExcedente = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(larguraExcedente).toBeLessThanOrEqual(1)

    await expect(page.getByRole('navigation', { name: 'Menu principal' }).getByRole('link', { name: 'Vitrine', exact: true })).toBeHidden()
    // Menu na parte de baixo: abas fixas e folha com os demais links.
    await page.getByRole('button', { name: 'Abrir menu' }).click()
    await expect(page.locator('#menu-mobile').getByRole('link', { name: 'Edições' })).toBeVisible()
    await page.getByRole('button', { name: 'Fechar menu' }).click()
    await page.getByRole('navigation', { name: 'Barra de navegação' }).getByRole('link', { name: 'Vitrine' }).click()
    await expect(page).toHaveURL(/\/vitrine/)
    await expect(page.getByRole('heading', { name: 'Vitrine de Trabalhos' })).toBeVisible()
  })

  test('Ctrl + B abre e fecha a gaveta do painel em telas menores', async ({ page }) => {
    await entrar(page)
    await expect(page.getByText('Trabalhos cadastrados')).toBeVisible()
    const gaveta = page.getByRole('complementary', { name: 'Gaveta do menu' })
    await page.keyboard.press('Control+b')
    await expect(gaveta).toBeVisible()
    await page.keyboard.press('Control+b')
    await expect(gaveta).toBeHidden()
    await page.getByRole('button', { name: 'Abrir menu' }).click()
    await page.keyboard.press('Escape')
    await expect(gaveta).toBeHidden()
  })

  test('cards da vitrine ocupam uma coluna', async ({ page }) => {
    await page.goto('/vitrine')
    const cards = page.getByRole('article')
    await expect(cards.first()).toBeVisible()
    // Mede novamente até as animações de entrada terminarem.
    await expect(async () => {
      const [a, b] = await Promise.all([cards.nth(0).boundingBox(), cards.nth(1).boundingBox()])
      expect(Math.abs(a!.x - b!.x)).toBeLessThan(2)
      expect(b!.y).toBeGreaterThan(a!.y + a!.height - 2)
    }).toPass({ timeout: 10_000 })
  })
})
