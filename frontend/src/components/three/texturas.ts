/** Texturas desenhadas em canvas para a estante 3D, sem baixar imagens externas. */
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

/** Cria um canvas e a textura correspondente depois de desenhar nele. */
function desenhar(largura: number, altura: number, pintar: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = largura
  canvas.height = altura
  const contexto = canvas.getContext('2d')
  if (contexto) pintar(contexto)
  const textura = new CanvasTexture(canvas)
  textura.colorSpace = SRGBColorSpace
  textura.anisotropy = 8
  return textura
}

/** Lombada: filetes dourados e o nome da área escrito na vertical, sobre fundo transparente. */
export function texturaLombada(titulo: string, largura: number, altura: number, dourado: string) {
  const w = 128
  const h = Math.round((w * altura) / largura)
  return desenhar(w, h, (c) => {
    // Dois pares de filetes, no alto e no pé do livro.
    c.fillStyle = dourado
    for (const y of [36, 58, h - 68, h - 46]) c.fillRect(8, y, w - 16, 9)

    // Título girado para ler de baixo para cima, reduzido até caber.
    c.translate(w / 2, h / 2)
    c.rotate(-Math.PI / 2)
    c.fillStyle = '#ffffff'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const maximo = h - 180
    let corpo = 54
    do {
      c.font = `700 ${corpo}px Inter, 'Segoe UI', sans-serif`
      corpo -= 2
    } while (c.measureText(titulo).width > maximo && corpo > 24)
    c.fillText(titulo, 0, 2)
  })
}

/** Madeira: cor de base riscada por veios claros e escuros. */
export function texturaMadeira(base: string) {
  const textura = desenhar(512, 512, (c) => {
    c.fillStyle = base
    c.fillRect(0, 0, 512, 512)
    // Sequência pseudoaleatória fixa: o desenho é sempre o mesmo.
    let semente = 7
    const sortear = () => (semente = (semente * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 170; i += 1) {
      const y = sortear() * 512
      c.strokeStyle = sortear() > 0.5 ? 'rgba(255,235,205,0.10)' : 'rgba(50,25,8,0.14)'
      c.lineWidth = 0.5 + sortear() * 2.5
      c.beginPath()
      c.moveTo(0, y)
      c.bezierCurveTo(170, y + sortear() * 14 - 7, 340, y + sortear() * 14 - 7, 512, y)
      c.stroke()
    }
  })
  textura.wrapS = textura.wrapT = RepeatWrapping
  return textura
}
