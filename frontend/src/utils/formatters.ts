/** Formatação de datas, números e textos em pt-BR. */

// Número no padrão brasileiro.
export const formatarNumero = (valor: number) => new Intl.NumberFormat('pt-BR').format(valor)

// Data por extenso, sem deslocamento de fuso.
export function formatarData(valor: string | null | undefined, opcoes: Intl.DateTimeFormatOptions = { dateStyle: 'long' }) {
  if (!valor) return ''
  // Datas "AAAA-MM-DD" são tratadas como data local (evita voltar um dia pelo fuso).
  const data = /^\d{4}-\d{2}-\d{2}$/.test(valor) ? new Date(`${valor}T12:00:00`) : new Date(valor)
  return new Intl.DateTimeFormat('pt-BR', opcoes).format(data)
}

// Tamanho de arquivo legível.
export function formatarTamanho(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Quantidade acompanhada da palavra no singular ou plural.
export const pluralizar = (quantidade: number, singular: string, plural = `${singular}s`) =>
  `${formatarNumero(quantidade)} ${quantidade === 1 ? singular : plural}`

// Corta textos longos com reticências.
export function resumir(texto: string, limite = 160) {
  if (texto.length <= limite) return texto
  return `${texto.slice(0, texto.lastIndexOf(' ', limite))}…`
}

// Iniciais de um nome.
export function iniciais(nome: string) {
  return nome
    // Remove todos os títulos do início: "Prof. Dr. Fulano" vira "Fulano".
    .replace(/^((Prof|Profa|Dr|Dra|Me|Ma|Esp)\.\s*)+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

// Nomes das titulações.
const TITULACOES: Record<string, string> = {
  especialista: 'Especialista',
  mestre: 'Mestre(a)',
  doutor: 'Doutor(a)',
  pos_doutor: 'Pós-doutor(a)',
  outro: 'Outro',
}
export const formatarTitulacao = (t: string | null | undefined) => (t ? TITULACOES[t] ?? t : '')

/** Extrai o ID de vídeos do YouTube para montar o embed. */
// Converte um endereço do YouTube no formato incorporável.
export function youtubeEmbed(url: string | null | undefined) {
  if (!url) return null
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null
}
