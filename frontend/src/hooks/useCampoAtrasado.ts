/** Campo de texto ligado a um filtro da URL: busca sozinho enquanto a pessoa digita. */
import { useEffect, useState } from 'react'
import { useDebounce } from './useDebounce'

/**
 * @param valorUrl valor atual do filtro na URL
 * @param aoMudar chamado com o texto (sem espaços nas pontas) após uma pausa na digitação
 */
export function useCampoAtrasado(valorUrl: string, aoMudar: (valor: string) => void, atraso = 350) {
  const [texto, setTexto] = useState(valorUrl)
  const atrasado = useDebounce(texto, atraso)

  // Envia o texto para a URL somente quando a digitação faz uma pausa.
  useEffect(() => {
    if (atrasado.trim() !== valorUrl) aoMudar(atrasado.trim())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atrasado])

  // Quando a URL muda por fora (limpar filtros, voltar), o campo acompanha.
  const [anterior, setAnterior] = useState(valorUrl)
  if (anterior !== valorUrl) {
    setAnterior(valorUrl)
    if (valorUrl !== atrasado.trim()) setTexto(valorUrl)
  }

  return [texto, setTexto] as const
}
