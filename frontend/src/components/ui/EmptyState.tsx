/** Aviso exibido quando não há o que mostrar. */
import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { SearchX } from 'lucide-react'

// Mensagem, ícone e ação sugerida.
interface EmptyStateProps {
  titulo: string
  descricao?: string
  icone?: ReactNode
  acao?: ReactNode
}

// role="status" faz o aviso ser anunciado por leitores de tela.
export function EmptyState({ titulo, descricao, icone, acao }: EmptyStateProps) {
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="card flex flex-col items-center px-6 py-14 text-center"
    >
      <span className="mb-4 grid size-14 place-items-center rounded-md bg-superficie-2 text-primaria">{icone ?? <SearchX className="size-7" />}</span>
      <h3 className="text-2xl">{titulo}</h3>
      {descricao && <p className="mt-1 max-w-md text-sm text-suave">{descricao}</p>}
      {acao && <div className="mt-5">{acao}</div>}
    </motion.div>
  )
}
