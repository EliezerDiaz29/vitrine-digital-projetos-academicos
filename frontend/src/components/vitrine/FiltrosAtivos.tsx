import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

export interface FiltroAtivo {
  chave: string
  rotulo: string
}

/** Lista os filtros aplicados como chips removíveis + botão "limpar tudo" (RF18). */
export function FiltrosAtivos({ filtros, aoRemover, aoLimpar }: { filtros: FiltroAtivo[]; aoRemover: (chave: string) => void; aoLimpar: () => void }) {
  if (!filtros.length) return null
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Filtros aplicados">
      <AnimatePresence initial={false}>
        {filtros.map((f) => (
          <motion.button
            key={f.chave}
            type="button"
            layout
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => aoRemover(f.chave)}
            className="inline-flex items-center gap-1.5 rounded-full bg-senac-50 py-1 pr-2 pl-3 text-xs font-semibold text-senac-800 transition hover:bg-senac-100 dark:bg-senac-500/15 dark:text-senac-200"
            aria-label={`Remover filtro ${f.rotulo}`}
          >
            {f.rotulo}
            <X className="size-3.5" />
          </motion.button>
        ))}
      </AnimatePresence>
      <button type="button" onClick={aoLimpar} className="text-xs font-semibold text-laranja-600 hover:underline dark:text-laranja-400">
        Limpar filtros
      </button>
    </div>
  )
}
