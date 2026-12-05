/** Filtro por edição da mostra. */
import { CalendarRange, ChevronDown } from 'lucide-react'
import type { Edicao } from '@/types'

// Edições, escolha atual e edição vigente.
interface EdicaoSelectorProps {
  edicoes: Edicao[]
  valor: string
  atualId: number | null
  aoMudar: (slug: string) => void
}

/** Seleção de edição (RF45) com destaque visual da edição atual e da selecionada (RF47). */
export function EdicaoSelector({ edicoes, valor, atualId, aoMudar }: EdicaoSelectorProps) {
  return (
    <label className="relative flex w-full items-center">
      <span className="sr-only">Edição</span>
      <CalendarRange className="pointer-events-none absolute left-3.5 size-4 text-laranja-500" aria-hidden />
      <select
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        className="h-11 w-full cursor-pointer appearance-none rounded-full border border-borda bg-superficie pr-10 pl-10 text-sm font-semibold text-texto shadow-sm transition focus:border-senac-500 focus:ring-4 focus:ring-senac-500/15 focus:outline-none"
      >
        <option value="">Todas as edições</option>
        {edicoes.map((e) => (
          <option key={e.id} value={e.slug}>
            {e.nome} ({e.ano}){e.id === atualId ? ', atual' : ''} - {e.total ?? 0}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 size-4 text-suave" aria-hidden />
    </label>
  )
}
