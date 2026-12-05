/** Tabela reutilizável. */
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'

// Definição de uma coluna.
export interface Coluna<T> {
  chave: string
  titulo: string
  render: (item: T) => ReactNode
  className?: string
  /** Esconde a coluna em telas pequenas. */
  ocultarNoCelular?: boolean
}

// Dados, estado de carregamento e conteúdo para lista vazia.
interface DataTableProps<T> {
  colunas: Coluna<T>[]
  dados: T[]
  chave: (item: T) => string | number
  carregando?: boolean
  vazio?: ReactNode
  rotuloAcessivel: string
}

/** Tabela genérica do painel: esqueleto, estado vazio e animação das linhas. */
export function DataTable<T>({ colunas, dados, chave, carregando = false, vazio, rotuloAcessivel }: DataTableProps<T>) {
  // Sem dados: mostra o estado vazio.
  if (!carregando && !dados.length) return <>{vazio ?? <EmptyState titulo="Nenhum registro encontrado" />}</>

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm" aria-label={rotuloAcessivel} aria-busy={carregando}>
          {/* Cabeçalho. */}
          <thead className="border-b border-borda bg-superficie-2/60 text-[13px] text-suave">
            <tr>
              {colunas.map((c) => (
                <th key={c.chave} scope="col" className={`px-4 py-3 font-semibold whitespace-nowrap ${c.ocultarNoCelular ? 'hidden md:table-cell' : ''} ${c.className ?? ''}`}>
                  {c.titulo}
                </th>
              ))}
            </tr>
          </thead>
          {/* Linhas esqueleto na primeira carga; depois os dados. */}
          <tbody className={`divide-y divide-borda transition-opacity ${carregando && dados.length ? 'opacity-50' : ''}`}>
            {carregando && !dados.length
              ? Array.from({ length: 6 }, (_, i) => (
                  <tr key={i}>
                    {colunas.map((c) => (
                      <td key={c.chave} className={`px-4 py-4 ${c.ocultarNoCelular ? 'hidden md:table-cell' : ''}`}>
                        <Skeleton className="h-4 w-full max-w-40" />
                      </td>
                    ))}
                  </tr>
                ))
              : (
                <AnimatePresence initial={false}>
                  {dados.map((item, i) => (
                    <motion.tr
                      key={chave(item)}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 10) * 0.025 } }}
                      exit={{ opacity: 0, x: -20 }}
                      className="transition-colors hover:bg-superficie-2/50"
                    >
                      {colunas.map((c) => (
                        <td key={c.chave} className={`px-4 py-3 align-middle ${c.ocultarNoCelular ? 'hidden md:table-cell' : ''} ${c.className ?? ''}`}>
                          {c.render(item)}
                        </td>
                      ))}
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
