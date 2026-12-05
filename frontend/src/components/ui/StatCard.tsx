import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { AnimatedCounter } from './AnimatedCounter'

interface StatCardProps {
  rotulo: string
  valor: number
  icone: ReactNode
  tom?: 'azul' | 'laranja' | 'verde' | 'roxo'
  detalhe?: ReactNode
}

const TONS = {
  azul: 'from-senac-500 to-senac-700 shadow-senac-600/30',
  laranja: 'from-laranja-400 to-laranja-600 shadow-laranja-500/30',
  verde: 'from-emerald-400 to-emerald-600 shadow-emerald-500/30',
  roxo: 'from-violet-400 to-violet-600 shadow-violet-500/30',
}

/** Indicador numérico com contador animado (usado na home e no painel). */
export function StatCard({ rotulo, valor, icone, tom = 'azul', detalhe }: StatCardProps) {
  return (
    <motion.div whileHover={{ y: -4 }} className="card flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
      <span className={`grid size-10 shrink-0 place-items-center rounded-2xl sm:size-12 bg-gradient-to-br text-white shadow-lg ${TONS[tom]}`}>{icone}</span>
      <div className="min-w-0">
        <p className="font-display text-2xl font-extrabold md:text-3xl">
          <AnimatedCounter valor={valor} />
        </p>
        <p className="text-sm leading-tight text-suave">{rotulo}</p>
        {detalhe && <div className="mt-0.5 text-xs text-suave">{detalhe}</div>}
      </div>
    </motion.div>
  )
}
