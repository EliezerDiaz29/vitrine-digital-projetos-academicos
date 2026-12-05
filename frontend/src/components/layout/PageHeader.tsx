import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Breadcrumbs, type Migalha } from './Breadcrumbs'

interface PageHeaderProps {
  titulo: ReactNode
  subtitulo?: ReactNode
  etiqueta?: ReactNode
  migalhas?: Migalha[]
  acoes?: ReactNode
  children?: ReactNode
}

/** Cabeçalho padrão das páginas internas, com fundo decorativo animado. */
export function PageHeader({ titulo, subtitulo, etiqueta, migalhas, acoes, children }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-borda bg-gradient-to-b from-senac-50/80 to-fundo dark:from-senac-950/60">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <motion.div
          className="absolute -top-24 -right-20 size-72 rounded-full bg-senac-400/20 blur-3xl"
          animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0.9, 0.6] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute -bottom-28 left-10 size-64 rounded-full bg-laranja-400/20 blur-3xl"
          animate={{ scale: [1.1, 1, 1.1] }}
          transition={{ duration: 10, repeat: Infinity }}
        />
      </div>
      <div className="container-app relative py-10 md:py-14">
        {migalhas && <Breadcrumbs itens={migalhas} />}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            {etiqueta && <div className="mb-3">{etiqueta}</div>}
            <h1 className="text-3xl font-extrabold md:text-4xl lg:text-5xl">{titulo}</h1>
            {subtitulo && <p className="mt-3 max-w-2xl text-base text-suave md:text-lg">{subtitulo}</p>}
          </motion.div>
          {acoes && <div className="flex shrink-0 gap-2">{acoes}</div>}
        </div>
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  )
}
