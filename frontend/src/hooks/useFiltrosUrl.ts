/** Filtros guardados na barra de endereço. */
import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Mantém filtros sincronizados com a query string da URL, permitindo
 * compartilhar/voltar para uma pesquisa (ex.: /vitrine?area=ti&q=robo).
 */
export function useFiltrosUrl<T extends string>(chaves: readonly T[]) {
  const [params, setParams] = useSearchParams()

  // Um objeto com todas as chaves, mesmo as vazias.
  const filtros = useMemo(
    () => Object.fromEntries(chaves.map((c) => [c, params.get(c) ?? ''])) as Record<T, string>,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [params],
  )

  /** Atualiza um ou mais filtros; valores vazios são removidos da URL. */
  const atualizar = useCallback(
    (novos: Partial<Record<T, string | number | undefined>>, { manterPagina = false } = {}) => {
      setParams(
        (atual) => {
          const proximo = new URLSearchParams(atual)
          Object.entries(novos).forEach(([chave, valor]) => {
            if (valor === undefined || valor === '' || valor === null) proximo.delete(chave)
            else proximo.set(chave, String(valor))
          })
          // Qualquer mudança de filtro volta para a primeira página.
          if (!manterPagina && !('page' in novos)) proximo.delete('page')
          return proximo
        },
        { replace: true },
      )
    },
    [setParams],
  )

  // Remove todos os filtros, preservando os informados.
  const limpar = useCallback((manter: T[] = []) => {
    setParams((atual) => {
      const proximo = new URLSearchParams()
      manter.forEach((c) => atual.get(c) && proximo.set(c, atual.get(c)!))
      return proximo
    })
  }, [setParams])

  return { filtros, atualizar, limpar }
}
