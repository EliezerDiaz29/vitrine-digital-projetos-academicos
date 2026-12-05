import { expect, test } from '@playwright/test'

test.describe('Smartphone (CA12 / RNF01)', () => {
  test('a interface se adapta e o menu mobile funciona', async ({ page }) => {
    await page.goto('/')
    // Sem rolagem horizontal
    const larguraExcedente = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(larguraExcedente).toBeLessThanOrEqual(1)

    await expect(page.getByRole('navigation', { name: 'Menu principal' }).getByRole('link', { name: 'Vitrine', exact: true })).toBeHidden()
    await page.getByRole('button', { name: 'Abrir menu' }).click()
    await page.locator('#menu-mobile').getByRole('link', { name: 'Vitrine', exact: true }).click()
    await expect(page).toHaveURL(/\/vitrine/)
    await expect(page.getByRole('heading', { name: 'Vitrine de Trabalhos' })).toBeVisible()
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
