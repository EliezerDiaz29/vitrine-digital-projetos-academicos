/** Indicador numérico que pode ser apenas informativo, um link ou um botão que expande detalhes. */
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { AnimatedCounter } from './AnimatedCounter'

interface StatCardProps {
  rotulo: string
  valor: number
  icone?: ReactNode
  tom?: 'azul' | 'laranja' | 'verde' | 'roxo'
  detalhe?: ReactNode
  /** Destino ao clicar: o cartão vira um link. */
  para?: string
  /** Ação ao clicar: o cartão vira um botão que abre e fecha um painel. */
  aoClicar?: () => void
  expandido?: boolean
}

/** Cor do ícone conforme o tom escolhido. */
const TONS = {
  azul: 'bg-senac-100 text-senac-700 dark:bg-senac-500/20 dark:text-senac-200',
  laranja: 'bg-laranja-100 text-laranja-700 dark:bg-laranja-500/20 dark:text-laranja-300',
  verde: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  roxo: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
}

export function StatCard({ rotulo, valor, icone, tom = 'azul', detalhe, para, aoClicar, expandido }: StatCardProps) {
  const interativo = !!(para || aoClicar)
  const classe = `card group flex h-full w-full flex-col gap-4 p-5 text-left ${
    interativo ? 'transition duration-200 hover:-translate-y-0.5 hover:shadow-elevada active:scale-[0.98]' : ''
  } ${expandido ? '!border-primaria ring-2 ring-primaria/25' : ''}`

  // Conteúdo igual nas três variações do cartão.
  const conteudo = (
    <>
      <span className="flex items-center justify-between">
        {icone && <span className={`grid size-10 place-items-center rounded-full ${TONS[tom]}`}>{icone}</span>}
        {para && <ChevronRight className="size-5 text-suave transition group-hover:translate-x-1" aria-hidden />}
        {aoClicar && <ChevronDown className={`size-5 text-suave transition ${expandido ? 'rotate-180' : ''}`} aria-hidden />}
      </span>
      <span className="block">
        <span className="condensado block font-display text-4xl leading-none font-bold tabular-nums">
          <AnimatedCounter valor={valor} />
        </span>
        <span className="mt-2 block text-sm leading-tight font-medium text-suave">{rotulo}</span>
        {detalhe && <span className="mt-1 block text-xs text-suave">{detalhe}</span>}
      </span>
    </>
  )

  if (para) {
    return (
      <Link to={para} className={classe}>
        {conteudo}
      </Link>
    )
  }
  if (aoClicar) {
    return (
      <button type="button" onClick={aoClicar} aria-expanded={expandido} aria-controls="detalhes-numeros" className={classe}>
        {conteudo}
      </button>
    )
  }
  return <div className={classe}>{conteudo}</div>
}
