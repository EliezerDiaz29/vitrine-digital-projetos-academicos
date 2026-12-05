/** Etiqueta colorida. */
import type { ReactNode } from 'react'

// Tons disponíveis.
type Tom = 'azul' | 'laranja' | 'verde' | 'cinza' | 'vermelho' | 'roxo'

const TONS: Record<Tom, string> = {
  azul: 'bg-senac-100 text-senac-800 dark:bg-senac-500/15 dark:text-senac-300',
  laranja: 'bg-laranja-100 text-laranja-700 dark:bg-laranja-500/15 dark:text-laranja-300',
  verde: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  cinza: 'bg-superficie-2 text-suave',
  vermelho: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
  roxo: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
}

export function Badge({ children, tom = 'azul', cor, className = '' }: { children: ReactNode; tom?: Tom; cor?: string; className?: string }) {
  // "cor" usa a cor cadastrada da área como etiqueta sólida (legível nos dois temas).
  const estilo = cor ? { backgroundColor: cor, color: '#ffffff' } : undefined
  return (
    <span
      style={estilo}
      className={`inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-semibold ${cor ? '' : TONS[tom]} ${className}`}
    >
      {children}
    </span>
  )
}
