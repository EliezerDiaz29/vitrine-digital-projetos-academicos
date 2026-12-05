/** Testes dos favoritos. */
import { describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { FAVORITOS_KEY, FavoritesProvider, useFavoritos } from './FavoritesContext'
import { TRABALHOS } from '@/test/fixtures'

const wrapper = ({ children }: { children: ReactNode }) => <FavoritesProvider>{children}</FavoritesProvider>

// Inclusão, remoção e persistência.
describe('FavoritesContext', () => {
  it('começa vazio', () => {
    const { result } = renderHook(() => useFavoritos(), { wrapper })
    expect(result.current.total).toBe(0)
  })

  it('adiciona e remove favoritos com alternarFavorito', () => {
    const { result } = renderHook(() => useFavoritos(), { wrapper })
    let adicionou = false
    act(() => {
      adicionou = result.current.alternarFavorito(TRABALHOS[0])
    })
    expect(adicionou).toBe(true)
    expect(result.current.ehFavorito(TRABALHOS[0].id)).toBe(true)
    expect(result.current.total).toBe(1)

    act(() => {
      adicionou = result.current.alternarFavorito(TRABALHOS[0])
    })
    expect(adicionou).toBe(false)
    expect(result.current.total).toBe(0)
  })

  it('persiste no localStorage apenas os dados necessários', () => {
    const { result } = renderHook(() => useFavoritos(), { wrapper })
    act(() => {
      result.current.alternarFavorito(TRABALHOS[1])
    })
    const salvo = JSON.parse(localStorage.getItem(FAVORITOS_KEY) ?? '[]')
    expect(salvo).toHaveLength(1)
    expect(salvo[0]).toMatchObject({ id: 2, slug: 'gestao-estoque' })
    expect(salvo[0]).not.toHaveProperty('visualizacoes')
  })

  it('restaura favoritos salvos e permite limpar a lista', () => {
    localStorage.setItem(FAVORITOS_KEY, JSON.stringify([TRABALHOS[0], TRABALHOS[1]]))
    const { result } = renderHook(() => useFavoritos(), { wrapper })
    expect(result.current.total).toBe(2)
    act(() => result.current.removerFavorito(1))
    expect(result.current.total).toBe(1)
    act(() => result.current.limparFavoritos())
    expect(result.current.total).toBe(0)
  })

  it('ignora dados corrompidos no localStorage', () => {
    localStorage.setItem(FAVORITOS_KEY, '{quebrado')
    const { result } = renderHook(() => useFavoritos(), { wrapper })
    expect(result.current.favoritos).toEqual([])
  })
})
