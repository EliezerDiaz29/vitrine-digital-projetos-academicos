/** Abas de seleção. */
import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

// Uma aba.
export interface ChipTab {
  valor: string
  rotulo: string
  contagem?: number
  cor?: string
  icone?: ReactNode
}

// Itens e aba ativa.
interface ChipTabsProps {
  itens: ChipTab[]
  ativo: string
  aoMudar: (valor: string) => void
  grupo: string
  rotuloAcessivel: string
}

/** Abas em formato de "chips" com indicador animado e contagem (ex.: áreas da vitrine). */
export function ChipTabs({ itens, ativo, aoMudar, grupo, rotuloAcessivel }: ChipTabsProps) {
  return (
    <div role="tablist" aria-label={rotuloAcessivel} className="sem-barra -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {itens.map((item) => {
        // No celular as abas rolam na horizontal.
        const selecionado = item.valor === ativo
        return (
          <button
            key={item.valor || 'todos'}
            type="button"
            role="tab"
            aria-selected={selecionado}
            onClick={() => aoMudar(item.valor)}
            className={`relative inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              selecionado ? 'border-transparent text-white' : 'border-borda bg-superficie text-texto hover:bg-superficie-2'
            }`}
          >
            {/* Fundo que desliza até a aba escolhida. */}
            {selecionado && (
              <motion.span
                layoutId={`chip-${grupo}`}
                className="absolute -inset-px -z-0 rounded-full"
                style={{ backgroundColor: item.cor ?? 'var(--color-senac-700)' }}
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-2">
              {/* O ícone leva a cor da área quando a aba não está selecionada */}
              <span style={{ color: selecionado ? undefined : item.cor }}>{item.icone}</span>
              {item.rotulo}
              {typeof item.contagem === 'number' && (
                <span
                  className={`condensado grid min-w-6 place-items-center rounded-full px-1.5 text-xs tabular-nums ${selecionado ? 'bg-black/20' : 'bg-superficie-2 text-suave'}`}
                >
                  {item.contagem}
                </span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
