/** Perguntas e respostas expansíveis. */
import { useId, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

// Um item da lista.
export interface AccordionItem {
  titulo: string
  conteudo: ReactNode
}

/** Lista expansível (perguntas frequentes) com animação de altura. */
export function Accordion({ itens }: { itens: AccordionItem[] }) {
  // Apenas um item aberto por vez; o primeiro começa visível.
  const [aberto, setAberto] = useState<number | null>(0)
  // Prefixo dos ids que ligam cada botão ao seu painel.
  const base = useId()

  return (
    <div className="space-y-3">
      {itens.map((item, i) => {
        const expandido = aberto === i
        return (
          <div key={item.titulo} className={`card overflow-hidden transition-colors ${expandido ? 'border-senac-300 dark:border-senac-700' : ''}`}>
            <h3>
              <button
                type="button"
                id={`${base}-b${i}`}
                aria-expanded={expandido}
                aria-controls={`${base}-p${i}`}
                onClick={() => setAberto(expandido ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold"
              >
                {item.titulo}
                <motion.span animate={{ rotate: expandido ? 180 : 0 }} className="shrink-0 text-suave">
                  <ChevronDown className="size-5" />
                </motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {expandido && (
                <motion.div
                  id={`${base}-p${i}`}
                  role="region"
                  aria-labelledby={`${base}-b${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="px-5 pb-5 text-sm leading-relaxed text-suave">{item.conteudo}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
