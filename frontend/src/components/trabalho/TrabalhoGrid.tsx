import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { TrabalhoCard, type TrabalhoCardDados } from './TrabalhoCard'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'

interface TrabalhoGridProps {
  trabalhos: TrabalhoCardDados[]
  carregando?: boolean
  quantidadeEsqueleto?: number
  vazio?: ReactNode
  colunas?: 3 | 4
}

/** Grade responsiva de cards com entrada escalonada, esqueletos e estado vazio. */
export function TrabalhoGrid({ trabalhos, carregando = false, quantidadeEsqueleto = 6, vazio, colunas = 3 }: TrabalhoGridProps) {
  const grade = `grid gap-6 sm:grid-cols-2 ${colunas === 4 ? 'lg:grid-cols-3 xl:grid-cols-4' : 'lg:grid-cols-3'}`

  if (carregando && !trabalhos.length) {
    return (
      <div className={grade} aria-busy="true" aria-label="Carregando trabalhos">
        {Array.from({ length: quantidadeEsqueleto }, (_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (!trabalhos.length) {
    return <>{vazio ?? <EmptyState titulo="Nenhum trabalho encontrado" />}</>
  }

  return (
    <ul className={`${grade} transition-opacity ${carregando ? 'pointer-events-none opacity-50' : ''}`} aria-busy={carregando}>
      <AnimatePresence mode="popLayout">
        {trabalhos.map((trabalho, i) => (
          <motion.li
            key={trabalho.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.06, ease: [0.16, 1, 0.3, 1] }}
          >
            <TrabalhoCard trabalho={trabalho} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
