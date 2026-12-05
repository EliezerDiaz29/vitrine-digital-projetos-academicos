/** Testes do tema. */
import { describe, expect, it } from 'vitest'
import { act, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { TEMA_KEY, ThemeProvider, useTheme } from './ThemeContext'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

const wrapper = ({ children }: { children: ReactNode }) => <ThemeProvider>{children}</ThemeProvider>

// Alternância e persistência.
describe('ThemeContext', () => {
  it('usa o tema claro por padrão (preferência do sistema = claro)', () => {
    const { result } = renderHook(() => useTheme(), { wrapper })
    expect(result.current.tema).toBe('claro')
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('restaura o tema salvo no localStorage', () => {
    localStorage.setItem(TEMA_KEY, 'escuro')
    const { result } = renderHook(() => useTheme(), { wrapper })
    expect(result.current.escuro).toBe(true)
    expect(document.documentElement).toHaveClass('dark')
  })

  it('alterna o tema, aplica a classe .dark e persiste a escolha', () => {
    const { result } = renderHook(() => useTheme(), { wrapper })
    act(() => result.current.alternarTema())
    expect(result.current.tema).toBe('escuro')
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem(TEMA_KEY)).toBe('escuro')
    act(() => result.current.alternarTema())
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('lança erro claro quando usado fora do provider', () => {
    expect(() => renderHook(() => useTheme())).toThrow(/ThemeProvider/)
  })
})

describe('ThemeToggle', () => {
  it('alterna o tema ao clicar e atualiza o rótulo acessível', async () => {
    const usuario = userEvent.setup()
    render(<ThemeToggle />, { wrapper })
    const botao = screen.getByRole('button', { name: 'Ativar modo escuro' })
    expect(botao).toHaveAttribute('aria-pressed', 'false')

    await usuario.click(botao)
    expect(screen.getByRole('button', { name: 'Ativar modo claro' })).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement).toHaveClass('dark')
  })
})
