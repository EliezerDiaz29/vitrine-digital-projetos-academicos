import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'

type Variante = 'primaria' | 'secundaria' | 'laranja' | 'contorno' | 'fantasma' | 'perigo'
type Tamanho = 'sm' | 'md' | 'lg' | 'icone'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante
  tamanho?: Tamanho
  carregando?: boolean
  icone?: ReactNode
}

const VARIANTES: Record<Variante, string> = {
  primaria: 'bg-senac-700 text-white hover:bg-senac-800 dark:bg-senac-400 dark:text-senac-950 dark:hover:bg-senac-300',
  secundaria: 'bg-superficie-2 text-texto hover:bg-borda',
  laranja: 'bg-laranja-500 text-senac-950 hover:bg-laranja-400',
  contorno: 'border border-borda bg-superficie text-texto hover:border-senac-400 hover:text-primaria',
  fantasma: 'text-suave hover:bg-superficie-2 hover:text-texto',
  perigo: 'bg-red-700 text-white hover:bg-red-800',
}

const TAMANHOS: Record<Tamanho, string> = {
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-13 px-7 text-base gap-2.5',
  icone: 'size-10 justify-center',
}

/** Botão com variantes, estado de carregamento e microinteração de clique. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variante = 'primaria', tamanho = 'md', carregando = false, icone, className = '', children, disabled, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      className={`inline-flex items-center justify-center rounded-md font-semibold whitespace-nowrap transition-colors duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-60 ${VARIANTES[variante]} ${TAMANHOS[tamanho]} ${className}`}
      {...props}
    >
      {carregando ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icone}
      {children}
    </button>
  )
})
