/** Dados e regras de organização dos livros da estante 3D. */

export interface Livro {
  id: number
  /** Índice da área (define a cor e a ordenação "por área"). */
  area: number
  altura: number
  largura: number
}

/** Áreas do conhecimento representadas na estante (mesmas cores do seeder). */
export const AREAS_ESTANTE = [
  { nome: 'Tecnologia da Informação', curto: 'Tecnologia', slug: 'tecnologia-da-informacao', cor: '#0a58aa' },
  { nome: 'Gestão e Negócios', curto: 'Gestão', slug: 'gestao-e-negocios', cor: '#d9780a' },
  { nome: 'Design e Comunicação', curto: 'Design', slug: 'design-e-comunicacao', cor: '#8429d6' },
  { nome: 'Saúde e Bem-estar', curto: 'Saúde', slug: 'saude-e-bem-estar', cor: '#c81e1e' },
  { nome: 'Gastronomia e Hospitalidade', curto: 'Gastronomia', slug: 'gastronomia-e-hospitalidade', cor: '#138a3d' },
  { nome: 'Meio Ambiente e Sustentabilidade', curto: 'Ambiente', slug: 'meio-ambiente-e-sustentabilidade', cor: '#0782a0' },
]

/** Coleção inicial (fora de ordem, para convidar o visitante a organizar). */
export const LIVROS: Livro[] = [
  { id: 1, area: 2, altura: 1.75, largura: 0.34 },
  { id: 2, area: 0, altura: 2.15, largura: 0.42 },
  { id: 3, area: 4, altura: 1.6, largura: 0.3 },
  { id: 4, area: 1, altura: 1.95, largura: 0.38 },
  { id: 5, area: 5, altura: 2.05, largura: 0.33 },
  { id: 6, area: 0, altura: 1.7, largura: 0.36 },
  { id: 7, area: 3, altura: 1.88, largura: 0.4 },
  { id: 8, area: 2, altura: 2.2, largura: 0.31 },
  { id: 9, area: 1, altura: 1.62, largura: 0.35 },
  { id: 10, area: 4, altura: 1.98, largura: 0.39 },
  { id: 11, area: 3, altura: 1.8, largura: 0.32 },
]

// Folga entre livros vizinhos.
export const ESPACO_ENTRE_LIVROS = 0.035

// Acesso rápido a um livro pelo id.
const porId = new Map(LIVROS.map((l) => [l.id, l]))
export const livro = (id: number) => porId.get(id)!

/** Largura total ocupada pelos livros, incluindo espaços. */
export const LARGURA_FILEIRA = LIVROS.reduce((s, l) => s + l.largura, 0) + ESPACO_ENTRE_LIVROS * (LIVROS.length - 1)

/** Posição X do centro de cada livro, na ordem informada (fileira centralizada em 0). */
export function posicoes(ordem: number[]): Map<number, number> {
  const mapa = new Map<number, number>()
  let x = -LARGURA_FILEIRA / 2
  for (const id of ordem) {
    const { largura } = livro(id)
    mapa.set(id, x + largura / 2)
    x += largura + ESPACO_ENTRE_LIVROS
  }
  return mapa
}

/** Ordem provisória enquanto um livro é arrastado até a posição X. */
export function ordemArrastando(ordem: number[], id: number, x: number): number[] {
  const restantes = ordem.filter((i) => i !== id)
  const centros = posicoes(ordem)
  const indice = restantes.findIndex((i) => x < centros.get(i)!)
  const destino = indice === -1 ? restantes.length : indice
  return [...restantes.slice(0, destino), id, ...restantes.slice(destino)]
}

// Agrupa por área e, dentro dela, do maior para o menor.
export const ordenarPorArea = (ordem: number[]) =>
  [...ordem].sort((a, b) => livro(a).area - livro(b).area || livro(b).altura - livro(a).altura)

// Do mais alto para o mais baixo.
export const ordenarPorAltura = (ordem: number[]) => [...ordem].sort((a, b) => livro(b).altura - livro(a).altura)

/** Embaralha garantindo que a ordem mude. */
export function embaralhar(ordem: number[]): number[] {
  let nova = ordem
  while (nova.join() === ordem.join()) {
    nova = [...ordem]
    for (let i = nova.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[nova[i], nova[j]] = [nova[j], nova[i]]
    }
  }
  return nova
}
