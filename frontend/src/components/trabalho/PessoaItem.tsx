/** Apresentação de uma pessoa. */
import type { ReactNode } from 'react'
import { Avatar } from '@/components/ui/Avatar'

/** Linha com avatar, nome e informação secundária (autores e orientadores). */
export function PessoaItem({ nome, detalhe, selo }: { nome: string; detalhe?: ReactNode; selo?: ReactNode }) {
  return (
    <li className="flex items-center gap-3 rounded-md p-2 transition hover:bg-superficie-2">
      <Avatar nome={nome} />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm leading-snug font-semibold">{nome}</p>
        {detalhe && <p className="truncate text-xs text-suave">{detalhe}</p>}
      </div>
      {selo}
    </li>
  )
}
