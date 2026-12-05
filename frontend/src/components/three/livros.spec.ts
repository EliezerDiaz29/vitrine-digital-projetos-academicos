/** Testes das regras de organização da estante. */
import { describe, expect, it } from 'vitest'
import { embaralhar, LARGURA_FILEIRA, livro, LIVROS, ordemArrastando, ordenarPorAltura, ordenarPorArea, posicoes } from './livros'

const ORDEM = LIVROS.map((l) => l.id)

// Posicionamento, arraste e ordenações.
describe('organização da estante', () => {
  it('distribui os livros lado a lado, centralizados e sem sobreposição', () => {
    const xs = posicoes(ORDEM)
    const primeiro = livro(ORDEM[0])
    const ultimo = livro(ORDEM.at(-1)!)
    expect(xs.get(ORDEM[0])! - primeiro.largura / 2).toBeCloseTo(-LARGURA_FILEIRA / 2)
    expect(xs.get(ORDEM.at(-1)!)! + ultimo.largura / 2).toBeCloseTo(LARGURA_FILEIRA / 2)
    for (let i = 1; i < ORDEM.length; i += 1) {
      const anterior = xs.get(ORDEM[i - 1])! + livro(ORDEM[i - 1]).largura / 2
      const atual = xs.get(ORDEM[i])! - livro(ORDEM[i]).largura / 2
      expect(atual).toBeGreaterThan(anterior)
    }
  })

  it('ao arrastar um livro para a direita, ele vai para o fim da fileira', () => {
    const nova = ordemArrastando(ORDEM, ORDEM[0], LARGURA_FILEIRA)
    expect(nova.at(-1)).toBe(ORDEM[0])
    expect(nova).toHaveLength(ORDEM.length)
  })

  it('ao arrastar para a esquerda, ele vai para o início', () => {
    const id = ORDEM.at(-1)!
    expect(ordemArrastando(ORDEM, id, -LARGURA_FILEIRA)[0]).toBe(id)
  })

  it('organiza por área (cores agrupadas) e por altura', () => {
    const areas = ordenarPorArea(ORDEM).map((id) => livro(id).area)
    expect(areas).toEqual([...areas].sort((a, b) => a - b))
    const alturas = ordenarPorAltura(ORDEM).map((id) => livro(id).altura)
    expect(alturas).toEqual([...alturas].sort((a, b) => b - a))
  })

  it('embaralhar sempre muda a ordem, sem perder livros', () => {
    const nova = embaralhar(ORDEM)
    expect(nova.join()).not.toBe(ORDEM.join())
    expect([...nova].sort((a, b) => a - b)).toEqual([...ORDEM].sort((a, b) => a - b))
  })
})
