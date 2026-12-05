/** Testes ponta a ponta da área pública. */
import { expect, test } from '@playwright/test'

// Percurso de quem visita a vitrine.
test.describe('Fluxo do visitante', () => {
  test('página inicial apresenta o evento, números e destaques (CA01)', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Projetos acadêmicos do Senac Joinville')
    await expect(page.getByText('3ª Mostra de Projetos Acadêmicos').first()).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Explore por área' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Em destaque' })).toBeVisible()
  })

  test('vitrine, filtro por área, pesquisa, detalhes, favoritos (CA02-CA06)', async ({ page }) => {
    await page.goto('/vitrine')
    await expect(page.getByText(/26 trabalhos encontrados/)).toBeVisible()

    // CA03 - filtrar por área
    await page.getByRole('tab', { name: /Tecnologia da Informação/ }).click()
    await expect(page).toHaveURL(/area=tecnologia-da-informacao/)
    const cards = page.getByRole('article')
    await expect(cards.first()).toBeVisible()
    for (const badge of await page.locator('article').getByText('Tecnologia da Informação').all()) {
      await expect(badge).toBeVisible()
    }

    // CA04 - pesquisar pelo título
    await page.getByRole('searchbox', { name: 'Pesquisar trabalhos' }).fill('phishing')
    await expect(page.getByText('1 trabalho encontrado')).toBeVisible()

    // CA06 - abrir o trabalho
    await page.getByRole('link', { name: /Ver detalhes de Detecção de phishing/ }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Detecção de phishing em e-mails com aprendizado de máquina')
    await expect(page.getByRole('heading', { name: 'Resumo' })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Autores/ })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Galeria de imagens' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Pôster e documentos' })).toBeVisible()

    // Galeria (lightbox)
    await page.getByRole('button', { name: /^Ampliar/ }).first().click()
    await expect(page.getByRole('dialog', { name: 'Galeria de imagens' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()

    // Favoritar e conferir na página de favoritos
    await page.getByRole('button', { name: 'Favoritar' }).click()
    await expect(page.getByRole('link', { name: 'Favoritos (1)' })).toBeVisible()
    await page.getByRole('link', { name: 'Favoritos (1)' }).click()
    await expect(page.getByRole('heading', { name: /Detecção de phishing/ })).toBeVisible()
  })

  test('pesquisa por autor e mensagem de nenhum resultado (CA05, RF17, RF18)', async ({ page }) => {
    await page.goto('/vitrine?autor=Ana%20Clara%20Martins')
    await expect(page.getByRole('button', { name: 'Remover filtro Autor: Ana Clara Martins' })).toBeVisible()
    await expect(page.getByRole('article').first()).toContainText('Ana Clara Martins')

    await page.goto('/vitrine?q=termo-inexistente-xyz')
    await expect(page.getByText('Nenhum trabalho encontrado')).toBeVisible()
    await page.getByRole('button', { name: 'Limpar filtros e ver todos' }).click()
    await expect(page.getByText(/26 trabalhos encontrados/)).toBeVisible()
  })

  test('edições anteriores continuam disponíveis (RF45-RF47)', async ({ page }) => {
    await page.goto('/edicoes')
    await page.getByRole('link', { name: 'Ver trabalhos desta edição' }).last().click()
    await expect(page).toHaveURL(/edicao=mostra-2024/)
    await expect(page.getByText('1ª Mostra de Projetos Acadêmicos').first()).toBeVisible()
    await expect(page.getByText(/5 trabalhos encontrados/)).toBeVisible()
  })

  test('formulário de contato com validação e envio', async ({ page }) => {
    await page.goto('/contato')
    await page.getByRole('button', { name: 'Enviar mensagem' }).click()
    await expect(page.getByText('Informe seu nome.')).toBeVisible()
    await page.getByLabel(/Nome/).fill('Visitante E2E')
    await page.getByLabel(/E-mail/).fill('visitante.e2e@example.com')
    await page.getByLabel(/Assunto/).fill('Teste automatizado')
    await page.getByLabel(/Mensagem/).fill('Mensagem enviada pelo teste ponta a ponta.')
    await page.getByRole('checkbox').check()
    await page.getByRole('button', { name: 'Enviar mensagem' }).click()
    await expect(page.getByText('Mensagem enviada!')).toBeVisible()
  })

  test('trabalho em rascunho não é acessível publicamente (RN07)', async ({ page }) => {
    await page.goto('/trabalhos/painel-de-indicadores-financeiros-para-meis')
    await expect(page.getByText('Trabalho não encontrado')).toBeVisible()
  })
})
