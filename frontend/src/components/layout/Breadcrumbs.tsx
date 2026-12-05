import { Link } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'

export interface Migalha {
  rotulo: string
  para?: string
}

/** Trilha de navegação ("você está aqui"). */
export function Breadcrumbs({ itens }: { itens: Migalha[] }) {
  return (
    <nav aria-label="Trilha de navegação" className="mb-5">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-suave">
        <li>
          <Link to="/" className="flex items-center gap-1 transition hover:text-primaria">
            <Home className="size-3.5" />
            <span className="sr-only sm:not-sr-only">Início</span>
          </Link>
        </li>
        {itens.map((item, i) => (
          <li key={`${item.rotulo}-${i}`} className="flex items-center gap-1">
            <ChevronRight className="size-3.5 opacity-60" aria-hidden />
            {item.para && i < itens.length - 1 ? (
              <Link to={item.para} className="transition hover:text-primaria">
                {item.rotulo}
              </Link>
            ) : (
              <span aria-current="page" className="line-clamp-1 font-medium text-texto">
                {item.rotulo}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
