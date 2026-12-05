/** Testes do contexto de autenticação. */
import { describe, expect, it } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { AuthProvider, useAuth } from './AuthContext'
import { TOKEN_KEY } from '@/services/api'

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>

// Login, sessão salva e encerramento.
describe('AuthContext', () => {
  it('sem token salvo, começa deslogado e sem verificação pendente', () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    expect(result.current.autenticado).toBe(false)
    expect(result.current.verificando).toBe(false)
  })

  it('login válido salva o token e carrega o usuário', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await act(async () => {
      await result.current.login('admin@senac.br', 'Admin@123')
    })
    expect(result.current.autenticado).toBe(true)
    expect(result.current.usuario?.papel).toBe('admin')
    expect(localStorage.getItem(TOKEN_KEY)).toBe('token-valido')
    expect(result.current.temPapel('admin')).toBe(true)
    expect(result.current.temPapel('editor')).toBe(false)
  })

  it('login inválido rejeita a promessa e mantém deslogado', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await expect(result.current.login('admin@senac.br', 'errada')).rejects.toBeTruthy()
    expect(result.current.autenticado).toBe(false)
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
  })

  it('restaura a sessão a partir do token salvo', async () => {
    localStorage.setItem(TOKEN_KEY, 'token-valido')
    const { result } = renderHook(() => useAuth(), { wrapper })
    expect(result.current.verificando).toBe(true)
    await waitFor(() => expect(result.current.verificando).toBe(false))
    expect(result.current.usuario?.email).toBe('admin@senac.br')
  })

  it('descarta token inválido', async () => {
    localStorage.setItem(TOKEN_KEY, 'token-expirado')
    const { result } = renderHook(() => useAuth(), { wrapper })
    await waitFor(() => expect(result.current.verificando).toBe(false))
    expect(result.current.autenticado).toBe(false)
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
  })

  it('logout remove token e usuário', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await act(async () => {
      await result.current.login('admin@senac.br', 'Admin@123')
    })
    act(() => result.current.logout())
    expect(result.current.autenticado).toBe(false)
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
  })

  it('encerra a sessão quando a API sinaliza token expirado', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await act(async () => {
      await result.current.login('admin@senac.br', 'Admin@123')
    })
    act(() => {
      window.dispatchEvent(new CustomEvent('auth:expirada'))
    })
    expect(result.current.autenticado).toBe(false)
  })
})
