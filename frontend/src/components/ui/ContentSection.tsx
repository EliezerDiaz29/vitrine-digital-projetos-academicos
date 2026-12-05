/** Seção de conteúdo com cabeçalho. */
import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

// Título, ícone e conteúdo.
interface ContentSectionProps {
  titulo: string
  icone?: ReactNode
  children: ReactNode
  id?: string
  className?: string
}

/** Bloco de conteúdo com título e ícone, usado nas páginas de detalhe e institucionais. */
export function ContentSection({ titulo, icone, children, id, className = '' }: ContentSectionProps) {
  return (
    <Reveal className={className}>
      <section id={id} aria-labelledby={id ? `${id}-titulo` : undefined} className="scroll-mt-24">
        <h2 id={id ? `${id}-titulo` : undefined} className="mb-4 flex items-center gap-2.5 text-3xl">
          {icone && (
            <span className="grid size-9 place-items-center rounded-md bg-superficie-2 text-primaria">
              {icone}
            </span>
          )}
          {titulo}
        </h2>
        {children}
      </section>
    </Reveal>
  )
}
