/** Navegação entre páginas de resultados. */

// Página atual, total e aviso de troca.
interface PaginationProps {
  pagina: number
  totalPaginas: number
  aoMudar: (pagina: number) => void
}

/** Gera a sequência de páginas com reticências: 1 … 4 5 6 … 12 */
function sequencia(atual: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const paginas = new Set([1, total, atual, atual - 1, atual + 1])
  const ordenadas = [...paginas].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  return ordenadas.flatMap((p, i) => (i > 0 && p - ordenadas[i - 1] > 1 ? (['…', p] as const) : [p]))
}

// Não aparece quando há uma única página.
export function Pagination({ pagina, totalPaginas, aoMudar }: PaginationProps) {
  if (totalPaginas <= 1) return null
  const botao =
    'grid h-10 min-w-10 place-items-center rounded-md px-3 text-sm font-semibold tabular-nums transition disabled:pointer-events-none disabled:opacity-40'

  return (
    <nav aria-label="Paginação" className="flex flex-wrap items-center justify-center gap-1.5">
      <button type="button" className={`${botao} hover:bg-superficie-2`} disabled={pagina === 1} onClick={() => aoMudar(pagina - 1)} aria-label="Página anterior">
        Anterior
      </button>
      {sequencia(pagina, totalPaginas).map((p, i) =>
        p === '…' ? (
          <span key={`r${i}`} className="px-1 text-suave">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => aoMudar(p)}
            aria-current={p === pagina ? 'page' : undefined}
            className={`${botao} ${p === pagina ? 'bg-senac-700 text-white dark:bg-senac-400 dark:text-senac-950' : 'hover:bg-superficie-2'}`}
          >
            {p}
          </button>
        ),
      )}
      <button type="button" className={`${botao} hover:bg-superficie-2`} disabled={pagina === totalPaginas} onClick={() => aoMudar(pagina + 1)} aria-label="Próxima página">
        Próxima
      </button>
    </nav>
  )
}
