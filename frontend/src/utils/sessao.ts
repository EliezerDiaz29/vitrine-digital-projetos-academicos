/**
 * Registro de atividade da sessão. Fica no localStorage para valer em todas as abas
 * e continuar contando mesmo com o navegador fechado.
 */
const ATIVIDADE_KEY = 'vitrine:atividade'
const LIMITE_KEY = 'vitrine:inatividade-minutos'

/** Usado quando o servidor não informa o limite. */
const MINUTOS_PADRAO = 15

/** Tempo máximo sem uso, em milissegundos. */
export const limiteInatividade = () => (Number(localStorage.getItem(LIMITE_KEY)) || MINUTOS_PADRAO) * 60_000

/** Guarda o limite informado pela API no login. */
export function definirLimite(minutos?: number) {
  if (minutos) localStorage.setItem(LIMITE_KEY, String(minutos))
}

/** Momento do último uso (zero quando ainda não há registro). */
export const ultimaAtividade = () => Number(localStorage.getItem(ATIVIDADE_KEY)) || 0

/** Marca que a pessoa acabou de usar o sistema. */
export const registrarAtividade = (quando = Date.now()) => localStorage.setItem(ATIVIDADE_KEY, String(quando))

/** Apaga o registro ao sair. */
export const encerrarRegistro = () => localStorage.removeItem(ATIVIDADE_KEY)

/** Verdadeiro quando o tempo sem uso ultrapassou o limite. */
export const sessaoVencida = () => ultimaAtividade() > 0 && Date.now() - ultimaAtividade() >= limiteInatividade()
