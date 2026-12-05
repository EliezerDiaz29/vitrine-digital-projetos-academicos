/** Sequência de acontecimentos em ordem. */
import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

// Um ponto da linha.
export interface TimelineItem {
  id: string | number
  marcador: ReactNode
  conteudo: ReactNode
  destaque?: boolean
}

/** Linha do tempo vertical com marcadores animados (etapas, edições...). */
export function Timeline({ itens }: { itens: TimelineItem[] }) {
  return (
    <ol className="relative space-y-8 border-l-2 border-dashed border-borda pl-8 md:pl-10">
      {itens.map((item, i) => (
        <motion.li
          key={item.id}
          className="relative"
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: i * 0.08 }}
        >
          <span
            className={`absolute top-1 -left-[2.95rem] grid size-10 place-items-center rounded-full border-4 border-fundo text-sm font-bold md:-left-[3.45rem] ${
              item.destaque ? 'bg-laranja-500 text-white shadow-lg shadow-laranja-500/40' : 'bg-senac-700 text-white dark:bg-senac-500'
            }`}
          >
            {item.destaque && <span className="absolute inset-0 animate-ping rounded-full bg-laranja-500/40" aria-hidden />}
            <span className="relative">{item.marcador}</span>
          </span>
          {item.conteudo}
        </motion.li>
      ))}
    </ol>
  )
}
