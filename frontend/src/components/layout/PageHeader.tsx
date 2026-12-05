/** Cabeçalho das páginas internas. */
import type { ReactNode } from 'react'
import { Breadcrumbs, type Migalha } from './Breadcrumbs'

// Título obrigatório; os demais blocos são opcionais.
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
    <section className="border-b border-borda bg-superficie">
      <div className="container-app py-10 md:py-14">
        {migalhas && <Breadcrumbs itens={migalhas} />}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            {etiqueta && <div className="mb-3">{etiqueta}</div>}
            <h1 className="text-4xl md:text-5xl lg:text-6xl">{titulo}</h1>
            {subtitulo && <p className="mt-4 max-w-2xl text-base text-suave md:text-lg">{subtitulo}</p>}
          </div>
          {acoes && <div className="flex shrink-0 gap-2">{acoes}</div>}
        </div>
        {/* Conteúdo extra, como a barra de pesquisa. */}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  )
}
