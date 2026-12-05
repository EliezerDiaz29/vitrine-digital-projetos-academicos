import type { ReactNode } from 'react'
import { AnimatedCounter } from './AnimatedCounter'

interface StatCardProps {
  rotulo: string
  valor: number
  icone?: ReactNode
  tom?: 'azul' | 'laranja' | 'verde' | 'roxo'
  detalhe?: ReactNode
  /** Sem moldura: para usar lado a lado dentro de uma faixa. */
  plano?: boolean
}

const FILETES = {
  azul: 'border-l-senac-700 dark:border-l-senac-400',
  laranja: 'border-l-laranja-500',
  verde: 'border-l-emerald-600 dark:border-l-emerald-400',
  roxo: 'border-l-violet-600 dark:border-l-violet-400',
}

/** Indicador numérico: número condensado (letreiro de lombada) com filete na cor do tom. */
export function StatCard({ rotulo, valor, icone, tom = 'azul', detalhe, plano = false }: StatCardProps) {
  return (
    <div className={`flex items-start justify-between gap-3 border-l-4 py-1 pl-4 ${FILETES[tom]} ${plano ? '' : 'card rounded-l-sm py-4 pr-4'}`}>
      <div className="min-w-0">
        <p className="condensado font-display text-4xl leading-none font-extrabold tabular-nums md:text-5xl">
          <AnimatedCounter valor={valor} />
        </p>
        <p className="mt-1.5 text-sm leading-tight text-suave">{rotulo}</p>
        {detalhe && <div className="mt-0.5 text-xs text-suave">{detalhe}</div>}
      </div>
      {icone && <span className="shrink-0 text-suave/70">{icone}</span>}
    </div>
  )
}
