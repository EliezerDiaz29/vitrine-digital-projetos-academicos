import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'

export type Tema = 'claro' | 'escuro'

interface ThemeContextValue {
  tema: Tema
  escuro: boolean
  /** Alterna o tema; com origem (x, y) anima um círculo a partir desse ponto. */
  alternarTema: (origem?: { x: number; y: number }) => void
  definirTema: (tema: Tema) => void
}

export const TEMA_KEY = 'vitrine:tema'

const ThemeContext = createContext<ThemeContextValue | null>(null)

function temaInicial(): Tema {
  try {
    const salvo = localStorage.getItem(TEMA_KEY)
    if (salvo === 'claro' || salvo === 'escuro') return salvo
  } catch {
    /* localStorage indisponível */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro'
}

const reduzirMovimento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>(temaInicial)

  // Aplica a classe .dark no <html> e persiste a escolha.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', tema === 'escuro')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema === 'escuro' ? '#060c18' : '#004A8D')
    try {
      localStorage.setItem(TEMA_KEY, tema)
    } catch {
      /* ignora */
    }
  }, [tema])

  const definirTema = useCallback((novo: Tema) => setTema(novo), [])

  const alternarTema = useCallback(
    (origem?: { x: number; y: number }) => {
      const proximo: Tema = tema === 'escuro' ? 'claro' : 'escuro'
      const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }

      if (!origem || !doc.startViewTransition || reduzirMovimento()) {
        setTema(proximo)
        return
      }

      // Transição circular suave a partir do botão (View Transitions API).
      const raio = Math.hypot(Math.max(origem.x, innerWidth - origem.x), Math.max(origem.y, innerHeight - origem.y))
      const transicao = doc.startViewTransition(() => {
        flushSync(() => setTema(proximo))
      })
      transicao.ready
        .then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${origem.x}px ${origem.y}px)`, `circle(${raio}px at ${origem.x}px ${origem.y}px)`] },
            { duration: 550, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
          )
        })
        .catch(() => {})
    },
    [tema],
  )

  const valor = useMemo(
    () => ({ tema, escuro: tema === 'escuro', alternarTema, definirTema }),
    [tema, alternarTema, definirTema],
  )

  return <ThemeContext.Provider value={valor}>{children}</ThemeContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme deve ser usado dentro de <ThemeProvider>')
  return ctx
}
