import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

/** Card de seção dos formulários do painel (título, descrição e conteúdo). */
export function FormSection({ titulo, descricao, icone, children, acao }: { titulo: string; descricao?: string; icone?: ReactNode; children: ReactNode; acao?: ReactNode }) {
  return (
    <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-5 md:p-6">
      <header className="mb-5 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {icone && <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-senac-50 text-senac-700 dark:bg-senac-500/10 dark:text-senac-300">{icone}</span>}
          <div>
            <h2 className="font-bold">{titulo}</h2>
            {descricao && <p className="mt-0.5 text-sm text-suave">{descricao}</p>}
          </div>
        </div>
        {acao}
      </header>
      {children}
    </motion.section>
  )
}
