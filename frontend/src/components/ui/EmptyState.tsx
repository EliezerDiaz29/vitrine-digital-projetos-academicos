import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { SearchX } from 'lucide-react'

interface EmptyStateProps {
  titulo: string
  descricao?: string
  icone?: ReactNode
  acao?: ReactNode
}

export function EmptyState({ titulo, descricao, icone, acao }: EmptyStateProps) {
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="card flex flex-col items-center px-6 py-14 text-center"
    >
      <motion.span
        className="mb-4 grid size-16 place-items-center rounded-2xl bg-senac-50 text-senac-600 dark:bg-senac-500/10 dark:text-senac-300"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        {icone ?? <SearchX className="size-8" />}
      </motion.span>
      <h3 className="text-lg font-bold">{titulo}</h3>
      {descricao && <p className="mt-1 max-w-md text-sm text-suave">{descricao}</p>}
      {acao && <div className="mt-5">{acao}</div>}
    </motion.div>
  )
}
