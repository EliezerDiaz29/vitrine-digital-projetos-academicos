/** Escolha única apresentada como cartões. */
import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

// Uma alternativa.
export interface OpcaoRadio<V extends string> {
  valor: V
  rotulo: string
  descricao?: string
  icone?: ReactNode
}

/** Grupo de opções em formato de cartões selecionáveis. */
export function RadioCards<V extends string>({
  opcoes,
  valor,
  aoMudar,
  nome,
  rotulo,
  colunas = 3,
}: {
  opcoes: OpcaoRadio<V>[]
  valor: V
  aoMudar: (v: V) => void
  nome: string
  rotulo: string
  colunas?: 1 | 2 | 3
}) {
  return (
    <fieldset>
      <legend className="rotulo">{rotulo}</legend>
      <div className={`grid gap-3 ${{ 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3' }[colunas]}`}>
        {opcoes.map((o) => {
          const selecionado = o.valor === valor
          return (
            <label
              key={o.valor}
              className={`relative cursor-pointer rounded-md border p-4 transition ${selecionado ? 'border-senac-500 bg-senac-50/60 dark:bg-senac-500/10' : 'border-borda hover:border-senac-300'}`}
            >
              <input type="radio" name={nome} value={o.valor} checked={selecionado} onChange={() => aoMudar(o.valor)} className="sr-only" />
              {selecionado && <motion.span layoutId={`radio-${nome}`} className="absolute inset-0 rounded-md ring-2 ring-senac-500" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
              <span className="relative flex items-center gap-2 text-sm font-semibold">
                {o.icone}
                {o.rotulo}
              </span>
              {o.descricao && <span className="relative mt-1 block text-xs text-suave">{o.descricao}</span>}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
