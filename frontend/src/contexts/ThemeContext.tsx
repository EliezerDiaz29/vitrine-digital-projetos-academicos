/** Contexto do tema claro e escuro. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'

// Temas disponíveis.
export type Tema = 'claro' | 'escuro'

interface ThemeContextValue {
  tema: Tema
  escuro: boolean
  /** Alterna o tema animando um círculo a partir de (x, y) ou, sem origem, do botão de tema. */
  alternarTema: (origem?: { x: number; y: number }) => void
  definirTema: (tema: Tema) => void
}

// Chave usada no armazenamento do navegador.
export const TEMA_KEY = 'vitrine:tema'

const ThemeContext = createContext<ThemeContextValue | null>(null)

// Usa a escolha salva ou a preferência do sistema.
function temaInicial(): Tema {
  try {
    const salvo = localStorage.getItem(TEMA_KEY)
    if (salvo === 'claro' || salvo === 'escuro') return salvo
  } catch {
    /* localStorage indisponível */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro'
}

// Respeita quem pede menos animação.
/** Centro do botão de tema visível; sem botão na tela, o canto superior direito. */
function centroDoBotaoTema() {
  const botao = Array.from(document.querySelectorAll('[data-botao-tema]')).find((el) => el.getBoundingClientRect().width > 0)
  if (!botao) return { x: window.innerWidth - 48, y: 36 }
  const r = botao.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

const reduzirMovimento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Fornece o tema para toda a aplicação.
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>(temaInicial)

  // Aplica a classe .dark no <html> e persiste a escolha.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', tema === 'escuro')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema === 'escuro' ? '#0B1B2E' : '#16315F')
    try {
      localStorage.setItem(TEMA_KEY, tema)
    } catch {
      /* ignora */
    }
  }, [tema])

  // Define um tema específico.
  const definirTema = useCallback((novo: Tema) => setTema(novo), [])

  const alternarTema = useCallback(
    (origem?: { x: number; y: number }) => {
      const proximo: Tema = tema === 'escuro' ? 'claro' : 'escuro'
      const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }

      if (!doc.startViewTransition || reduzirMovimento()) {
        setTema(proximo)
        return
      }

      // Transição circular suave a partir do botão (View Transitions API), também pelo teclado.
      const ponto = origem ?? centroDoBotaoTema()
      const raio = Math.hypot(Math.max(ponto.x, innerWidth - ponto.x), Math.max(ponto.y, innerHeight - ponto.y))
      const transicao = doc.startViewTransition(() => {
        flushSync(() => setTema(proximo))
      })
      transicao.ready
        .then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${ponto.x}px ${ponto.y}px)`, `circle(${raio}px at ${ponto.x}px ${ponto.y}px)`] },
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
// Acesso ao contexto.
export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme deve ser usado dentro de <ThemeProvider>')
  return ctx
}
