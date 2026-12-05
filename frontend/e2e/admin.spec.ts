/** Testes ponta a ponta da área administrativa. */
import { expect, test } from '@playwright/test'
import { EDITOR, entrar } from './helpers'

// Acesso, ciclo de um trabalho, edições, permissões e saída.
test.describe('Área administrativa', () => {
  test('bloqueia o acesso sem autenticação (CA07)', async ({ page }) => {
    await page.goto('/admin/trabalhos')
    await expect(page).toHaveURL(/\/admin\/login/)
    await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()
  })

  test('recusa credenciais inválidas', async ({ page }) => {
    await page.goto('/admin/login')
    await page.getByLabel('E-mail').fill('admin@senac.br')
    await page.getByLabel('Senha', { exact: true }).fill('senha-errada')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page.getByRole('alert')).toContainText('E-mail ou senha inválidos.')
  })

  test('ciclo completo do trabalho: cadastrar, upload, publicar, vitrine, arquivar, excluir (CA08-CA10)', async ({ page, context }) => {
    await entrar(page)
    await expect(page.getByText('Trabalhos cadastrados')).toBeVisible()

    // CA08 - cadastrar
    const titulo = `Projeto E2E ${Date.now()}`
    await page.goto('/admin/trabalhos/novo')
    await page.getByLabel('Título').fill(titulo)
    await page.getByLabel('Resumo').fill('Resumo do projeto cadastrado pelo teste ponta a ponta com Playwright.')
    await page.getByLabel('Edição').selectOption({ index: 1 })
    await page.getByLabel('Área do conhecimento').selectOption({ label: 'Tecnologia da Informação' })
    await page.getByLabel('Curso').selectOption({ index: 1 })
    await page.getByRole('button', { name: /^Autores/ }).click()
    await page.getByRole('option', { name: /Ana Clara Martins/ }).click()
    await page.keyboard.press('Escape')
    await page.getByText('Informações básicas').click()
    await page.getByLabel('Professor responsável').selectOption({ index: 1 })
    await page.getByLabel(/Palavras-chave/).fill('playwright')
    await page.keyboard.press('Enter')
    await page.getByRole('button', { name: 'Cadastrar trabalho' }).click()
    await expect(page).toHaveURL(/\/admin\/trabalhos\/\d+\/editar/)
    await expect(page.getByText(/Trabalho cadastrado/)).toBeVisible()

    // Upload de imagem (convertida para WebP no servidor)
    await page.locator('input[type=file]').setInputFiles({
      name: 'capa.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'),
    })
    await expect(page.getByText(/arquivo\(s\) enviado/)).toBeVisible()

    // Publicar (CA09 - editar)
    await page.getByText('Publicado', { exact: true }).click()
    await page.getByRole('button', { name: 'Salvar alterações' }).click()
    await expect(page.getByText('Trabalho atualizado com sucesso!')).toBeVisible()

    // Aparece na vitrine pública
    const vitrine = await context.newPage()
    await vitrine.goto(`/vitrine?q=${encodeURIComponent(titulo)}`)
    await expect(vitrine.getByRole('heading', { name: titulo })).toBeVisible()

    // CA10 - arquivar pela listagem, some da vitrine
    await page.goto(`/admin/trabalhos?q=${encodeURIComponent(titulo)}`)
    await page.getByRole('combobox', { name: `Situação de ${titulo}` }).selectOption('arquivado')
    await expect(page.getByText('agora está arquivado')).toBeVisible()
    await vitrine.reload()
    await expect(vitrine.getByText('Nenhum trabalho encontrado')).toBeVisible()

    // Excluir
    await page.getByRole('button', { name: 'Excluir' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Excluir' }).click()
    await expect(page.getByText('Trabalho excluído.')).toBeVisible()
  })

  test('cadastra nova edição disponível para associação (CA11)', async ({ page }) => {
    await entrar(page)
    await page.goto('/admin/edicoes')
    await page.getByRole('button', { name: 'Nova edição' }).click()
    const dialogo = page.getByRole('dialog')
    await dialogo.getByLabel('Nome').fill('Edição E2E')
    await dialogo.getByLabel('Ano').fill('2027')
    await dialogo.getByRole('button', { name: 'Cadastrar' }).click()
    await expect(page.getByText('Edição cadastrada com sucesso.')).toBeVisible()
    await page.goto('/admin/trabalhos/novo')
    await expect(page.getByLabel('Edição').locator('option', { hasText: 'Edição E2E' })).toHaveCount(1)
  })

  test('editor não acessa cadastros exclusivos do administrador', async ({ page }) => {
    await entrar(page, EDITOR)
    await expect(page.getByRole('link', { name: 'Usuários' })).toHaveCount(0)
    await page.goto('/admin/usuarios')
    await expect(page.getByText('Acesso restrito')).toBeVisible()
  })

  test('depois do login o painel responde ao teclado', async ({ page }) => {
    await entrar(page)
    await expect(page.getByText('Trabalhos cadastrados')).toBeVisible()
    await page.keyboard.press('Control+/')
    await expect(page.getByRole('dialog', { name: 'Atalhos de teclado' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
    // Ctrl + B recolhe e volta a expandir o menu lateral.
    await page.keyboard.press('Control+b')
    await expect(page.getByRole('button', { name: 'Expandir menu' })).toBeVisible()
    await page.keyboard.press('Control+b')
    await expect(page.getByRole('button', { name: 'Recolher menu' })).toBeVisible()
    // Ctrl + L troca o tema com a animação em círculo.
    await page.keyboard.press('Control+l')
    await expect(page.locator('html')).toHaveClass(/dark/)
    await page.keyboard.press('Control+2')
    await expect(page).toHaveURL(/\/admin\/trabalhos$/)
    await page.keyboard.press('Control+q')
    await expect(page).toHaveURL(/\/admin\/login/)
  })

  test('logout encerra a sessão', async ({ page }) => {
    await entrar(page)
    await page.getByRole('button', { name: /Administrador/ }).click()
    await page.getByRole('menuitem', { name: 'Sair' }).click()
    await expect(page).toHaveURL(/\/admin\/login/)
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/admin\/login/)
  })
})
