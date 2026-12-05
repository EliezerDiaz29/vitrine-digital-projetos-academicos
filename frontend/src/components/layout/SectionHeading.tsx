import type { ReactNode } from 'react'

interface SectionHeadingProps {
  titulo: ReactNode
  descricao?: ReactNode
  acao?: ReactNode
  centralizado?: boolean
}

/** Título padrão das seções (título + descrição + ação opcional). */
export function SectionHeading({ titulo, descricao, acao, centralizado = false }: SectionHeadingProps) {
  return (
    <div className={`mb-8 flex flex-col gap-4 ${centralizado ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`}>
      <div className={centralizado ? 'max-w-2xl' : 'max-w-3xl'}>
        <h2 className="text-4xl md:text-5xl">{titulo}</h2>
        {descricao && <p className="mt-3 text-base text-suave md:text-lg">{descricao}</p>}
      </div>
      {acao && <div className="shrink-0">{acao}</div>}
    </div>
  )
}
