/** Contexto dos favoritos. */
import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import type { TrabalhoCard } from '@/types'

/** Dados mínimos guardados para exibir os favoritos sem nova consulta. */
export type Favorito = Pick<TrabalhoCard, 'id' | 'slug' | 'titulo' | 'resumo' | 'ano' | 'area' | 'edicao' | 'instituicao' | 'autores' | 'capa'>

// Consultas e ações disponíveis.
interface FavoritesContextValue {
  favoritos: Favorito[]
  total: number
  ehFavorito: (id: number) => boolean
  alternarFavorito: (trabalho: Favorito) => boolean
  removerFavorito: (id: number) => void
  limparFavoritos: () => void
}

// Chave usada no armazenamento do navegador.
export const FAVORITOS_KEY = 'vitrine:favoritos'

const FavoritesContext = createContext<FavoritesContextValue | null>(null)

/** Lista de favoritos do visitante, salva no próprio navegador (sem cadastro). */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoritos, setFavoritos] = useLocalStorage<Favorito[]>(FAVORITOS_KEY, [])

  // Consulta se um trabalho está salvo.
  const ehFavorito = useCallback((id: number) => favoritos.some((f) => f.id === id), [favoritos])

  // Salva ou remove e informa qual das duas ações ocorreu.
  const alternarFavorito = useCallback(
    (trabalho: Favorito) => {
      const existe = favoritos.some((f) => f.id === trabalho.id)
      setFavoritos(existe ? favoritos.filter((f) => f.id !== trabalho.id) : [
        {
          id: trabalho.id,
          slug: trabalho.slug,
          titulo: trabalho.titulo,
          resumo: trabalho.resumo,
          ano: trabalho.ano,
          area: trabalho.area,
          edicao: trabalho.edicao,
          instituicao: trabalho.instituicao,
          autores: trabalho.autores.map(({ id, nome }) => ({ id, nome })),
          capa: trabalho.capa,
        },
        ...favoritos,
      ])
      return !existe
    },
    [favoritos, setFavoritos],
  )

  // Remoção individual e limpeza completa.
  const removerFavorito = useCallback((id: number) => setFavoritos((atual) => atual.filter((f) => f.id !== id)), [setFavoritos])
  const limparFavoritos = useCallback(() => setFavoritos([]), [setFavoritos])

  const valor = useMemo(
    () => ({ favoritos, total: favoritos.length, ehFavorito, alternarFavorito, removerFavorito, limparFavoritos }),
    [favoritos, ehFavorito, alternarFavorito, removerFavorito, limparFavoritos],
  )

  return <FavoritesContext.Provider value={valor}>{children}</FavoritesContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
// Acesso ao contexto.
export function useFavoritos() {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavoritos deve ser usado dentro de <FavoritesProvider>')
  return ctx
}
