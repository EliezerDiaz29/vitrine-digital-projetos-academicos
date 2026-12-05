/** Lista de trabalhos em grade. */
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { TrabalhoCard, type TrabalhoCardDados } from './TrabalhoCard'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'

// Itens, estado de carregamento e aparência.
interface TrabalhoGridProps {
  trabalhos: TrabalhoCardDados[]
  carregando?: boolean
  quantidadeEsqueleto?: number
  vazio?: ReactNode
  colunas?: 3 | 4
}

/** Grade responsiva de cards com entrada escalonada, esqueletos e estado vazio. */
export function TrabalhoGrid({ trabalhos, carregando = false, quantidadeEsqueleto = 6, vazio, colunas = 3 }: TrabalhoGridProps) {
  // Número de colunas conforme a largura da tela.
  const grade = `grid gap-6 sm:grid-cols-2 ${colunas === 4 ? 'lg:grid-cols-3 xl:grid-cols-4' : 'lg:grid-cols-3'}`

  // Primeira carga: esqueletos.
  if (carregando && !trabalhos.length) {
    return (
      <div className={grade} aria-busy="true" aria-label="Carregando trabalhos">
        {Array.from({ length: quantidadeEsqueleto }, (_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    )
  }

  // Nenhum resultado.
  if (!trabalhos.length) {
    return <>{vazio ?? <EmptyState titulo="Nenhum trabalho encontrado" />}</>
  }

  return (
    // Durante uma nova busca a lista fica esmaecida.
    <ul className={`${grade} transition-opacity ${carregando ? 'pointer-events-none opacity-50' : ''}`} aria-busy={carregando}>
      <AnimatePresence mode="popLayout">
        {trabalhos.map((trabalho, i) => (
          <motion.li
            key={trabalho.id}
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, delay: Math.min(i, 8) * 0.03 }}
          >
            <TrabalhoCard trabalho={trabalho} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
