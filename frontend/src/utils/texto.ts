/** Funções de texto usadas nas buscas feitas no navegador. */

/** Remove acentos e diferenças entre maiúsculas e minúsculas. */
export const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

/** Verdadeiro quando o texto contém o termo, ignorando acentos. */
export const contemTexto = (texto: string, termo: string) => normalizar(texto).includes(normalizar(termo))

/** Lê uma lista de ids no formato "1,2,3" vinda da URL. */
export const lerIds = (valor: string) => valor.split(',').map(Number).filter((n) => Number.isInteger(n) && n > 0)
