import type { ReactNode } from 'react'
import { Reveal } from '@/components/ui/Reveal'

interface SectionHeadingProps {
  etiqueta?: string
  titulo: ReactNode
  descricao?: ReactNode
  acao?: ReactNode
  centralizado?: boolean
}

/** Título padrão das seções (etiqueta + título + descrição + ação opcional). */
export function SectionHeading({ etiqueta, titulo, descricao, acao, centralizado = false }: SectionHeadingProps) {
  return (
    <Reveal
      className={`mb-10 flex flex-col gap-4 ${centralizado ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`}
    >
      <div className={centralizado ? 'max-w-2xl' : 'max-w-3xl'}>
        {etiqueta && (
          <span className="mb-3 inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-laranja-600 uppercase dark:text-laranja-400">
            <span className="h-px w-6 bg-current" aria-hidden />
            {etiqueta}
          </span>
        )}
        <h2 className="text-3xl font-extrabold md:text-4xl">{titulo}</h2>
        {descricao && <p className="mt-3 text-base text-suave md:text-lg">{descricao}</p>}
      </div>
      {acao && <div className="shrink-0">{acao}</div>}
    </Reveal>
  )
}
