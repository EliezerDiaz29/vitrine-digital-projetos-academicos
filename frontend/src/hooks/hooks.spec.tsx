/** Testes dos hooks. */
import { describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { useDebounce } from './useDebounce'
import { useForm, validar } from './useForm'
import { useAsync } from './useAsync'
import { useLocalStorage } from './useLocalStorage'

// Grupo de casos relacionados.
describe('useDebounce', () => {
  it('só atualiza o valor após o atraso', () => {
    vi.useFakeTimers()
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), { initialProps: { v: 'a' } })
    rerender({ v: 'ab' })
    expect(result.current).toBe('a')
    act(() => vi.advanceTimersByTime(300))
    expect(result.current).toBe('ab')
    vi.useRealTimers()
  })
})

// Grupo de casos relacionados.
describe('validadores', () => {
  it('validam os formatos esperados (RNF07)', () => {
    expect(validar.obrigatorio()('')).toBe('Campo obrigatório.')
    expect(validar.obrigatorio()([])).toBe('Campo obrigatório.')
    expect(validar.obrigatorio()('x')).toBeUndefined()
    expect(validar.email()('nao-e-email')).toBeDefined()
    expect(validar.email()('a@b.com')).toBeUndefined()
    expect(validar.url()('ftp://x')).toBeDefined()
    expect(validar.url()('https://senac.br')).toBeUndefined()
    expect(validar.senhaForte()('abcdefgh')).toBeDefined()
    expect(validar.senhaForte()('abc12345')).toBeUndefined()
    expect(validar.minimo(3)('ab')).toBeDefined()
    expect(validar.maxItens(5, 'máx')([1, 2, 3, 4, 5, 6])).toBe('máx')
  })
})

// Grupo de casos relacionados.
describe('useForm', () => {
  it('valida tudo, mostra erros e limpa ao corrigir', () => {
    const { result } = renderHook(() => useForm({ nome: '', email: '' }, { nome: [validar.obrigatorio('Informe o nome.')], email: [validar.email()] }))
    let valido = true
    act(() => {
      valido = result.current.validarTudo()
    })
    expect(valido).toBe(false)
    expect(result.current.erros.nome).toBe('Informe o nome.')

    act(() => result.current.definir('nome', 'Ana'))
    expect(result.current.erros.nome).toBeUndefined()

    act(() => {
      valido = result.current.validarTudo()
    })
    expect(valido).toBe(true)
  })

  it('redefine valores e erros', () => {
    const { result } = renderHook(() => useForm({ nome: 'x' }, {}))
    act(() => result.current.setErros({ nome: 'erro da API' }))
    act(() => result.current.redefinir({ nome: 'novo' }))
    expect(result.current.valores.nome).toBe('novo')
    expect(result.current.erros).toEqual({})
  })
})

// Grupo de casos relacionados.
describe('useAsync', () => {
  it('controla carregamento, dados e erro', async () => {
    const { result } = renderHook(() => useAsync(() => Promise.resolve(42), []))
    expect(result.current.carregando).toBe(true)
    await waitFor(() => expect(result.current.carregando).toBe(false))
    expect(result.current.dados).toBe(42)

    const falha = renderHook(() => useAsync(() => Promise.reject(new Error('x')), []))
    await waitFor(() => expect(falha.result.current.carregando).toBe(false))
    expect(falha.result.current.erro).toBeTruthy()
  })

  it('recarrega quando as dependências mudam', async () => {
    const fn = vi.fn((n: number) => Promise.resolve(n * 2))
    const { result, rerender } = renderHook(({ n }) => useAsync(() => fn(n), [n]), { initialProps: { n: 1 } })
    await waitFor(() => expect(result.current.dados).toBe(2))
    rerender({ n: 5 })
    await waitFor(() => expect(result.current.dados).toBe(10))
  })
})

describe('useLocalStorage', () => {
  it('persiste o valor', () => {
    const { result } = renderHook(() => useLocalStorage('chave-teste', 1))
    act(() => result.current[1](7))
    expect(localStorage.getItem('chave-teste')).toBe('7')
  })
})
