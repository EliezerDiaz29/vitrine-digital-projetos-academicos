/** Ações por linha de tabela. */
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

// Uma ação pode ser um botão ou um link.
export interface Acao {
  rotulo: string
  icone: ReactNode
  aoClicar?: () => void
  para?: string
  externo?: boolean
  perigo?: boolean
}

// Ações destrutivas ficam vermelhas ao passar o mouse.
const estilo = (perigo?: boolean) =>
  `grid size-9 place-items-center rounded-md text-suave transition ${perigo ? 'hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10' : 'hover:bg-superficie-2 hover:text-primaria'}`

/** Botões de ação compactos da linha da tabela (editar, excluir, etc.). */
export function RowActions({ acoes }: { acoes: Acao[] }) {
  return (
    <div className="flex items-center justify-end gap-1">
      {acoes.map((a) =>
        a.para ? (
          <Link key={a.rotulo} to={a.para} target={a.externo ? '_blank' : undefined} className={estilo(a.perigo)} title={a.rotulo} aria-label={a.rotulo}>
            {a.icone}
          </Link>
        ) : (
          <button key={a.rotulo} type="button" onClick={a.aoClicar} className={estilo(a.perigo)} title={a.rotulo} aria-label={a.rotulo}>
            {a.icone}
          </button>
        ),
      )}
    </div>
  )
}
